import {isAdmin, ownerIdentity, loginAvailable, passwordLogin, passwordLogout} from './auth';
import seed from '../data/insights.json';
import type {ArticleDoc,ArticleRecord,ArticleSnapshot} from '../src/lib/articles';
export interface StoredObject {body:ReadableStream;etag:string;httpMetadata?:{contentType?:string};customMetadata?:Record<string,string>;text():Promise<string>;arrayBuffer():Promise<ArrayBuffer>}
export interface Bucket {get(key:string):Promise<StoredObject|null>;put(key:string,value:string|ArrayBuffer|Uint8Array,options?:{onlyIf?:{etagMatches?:string;etagDoesNotMatch?:string};httpMetadata?:{contentType:string};customMetadata?:Record<string,string>}):Promise<unknown>}
export interface Env {BUCKET:Bucket;ASSETS:{fetch(request:Request):Promise<Response>};ADMIN_EMAIL?:string;ADMIN_USERNAME?:string;ADMIN_PASSWORD_HASH?:string;LOCAL_PREVIEW?:string}
export class HttpError extends Error {constructor(public status:number,message:string){super(message)}}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function localPreview(request:Request,env:Env){return env.LOCAL_PREVIEW==='true'&&['127.0.0.1','localhost','[::1]'].includes(new URL(request.url).hostname);}
const KEY='cms/articles-v1.json';
interface Store {items:ArticleRecord[]}
function seedStore():Store {return {items:seed.map(item=>{const doc:ArticleDoc={...item,imageAlt:item.title,author:'',language:'en'};return {id:'seed-'+item.slug,draft:doc,published:doc,status:'published',version:0,updatedAt:'',publishedAt:null,history:[]};})};}
async function read(env:Env){const object=await env.BUCKET.get(KEY);return {object,store:object?JSON.parse(await object.text()) as Store:seedStore()};}
async function commit(env:Env,store:Store,object:StoredObject|null){const value=JSON.stringify(store);if(new TextEncoder().encode(value).length>8*1024*1024)throw new HttpError(413,'The content store is full. Export a backup and contact support before adding more content.');const result=await env.BUCKET.put(KEY,value,{onlyIf:object?{etagMatches:object.etag}:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}});if(!result)throw new HttpError(409,'Content changed in another session. Reload the list before saving again.');}
async function bytes(request:Request,max:number){if(Number(request.headers.get('content-length'))>max)throw new HttpError(413,'The file or entry is too large.');const reader=request.body?.getReader();if(!reader)throw new HttpError(400,'Request body is missing.');const chunks:Uint8Array[]=[];let length=0;while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>max){await reader.cancel();throw new HttpError(413,'The file or entry is too large.');}chunks.push(value);}const out=new Uint8Array(length);let offset=0;for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.length;}return out;}
async function input(request:Request){if(!request.headers.get('content-type')?.startsWith('application/json'))throw new HttpError(415,'Expected JSON.');try{return JSON.parse(new TextDecoder().decode(await bytes(request,200000)));}catch(error){if(error instanceof HttpError)throw error;throw new HttpError(400,'Invalid request data.');}}
function field(value:unknown,label:string,max:number,required=false){if(typeof value!=='string'||value.length>max||(required&&!value.trim()))throw new HttpError(400,`Check ${label} (maximum ${max} characters).`);return value.trim();}
export function validateDoc(value:any):ArticleDoc {
 const slug=field(value?.slug,'web address',100,true);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw new HttpError(400,'Use lowercase English letters, numbers and hyphens for the web address.');
 const image=field(value.image,'cover image',200);if(image&&!/^\/images\/[a-zA-Z0-9_/-]+\.(?:jpg|jpeg|png|webp)$/.test(image)&&!/^\/media\/[a-f0-9-]{36}$/.test(image))throw new HttpError(400,'Upload a cover image or use an existing site image.');
 if(!['en','fa','ps'].includes(value.language))throw new HttpError(400,'Choose an article language.');
 if(!Array.isArray(value.body)||value.body.length>500||value.body.some((p:unknown)=>typeof p!=='string'))throw new HttpError(400,'Invalid article text.');const body=value.body.map((p:string)=>p.trim()).filter(Boolean);if(body.join('\n').length>80000)throw new HttpError(400,'Limit an article to 80,000 characters.');
 return {slug,title:field(value.title,'title',200,true),summary:field(value.summary,'summary',1000),kind:field(value.kind,'category',100),date:field(value.date,'date',60),read:field(value.read,'reading time',30),image,imageAlt:field(value.imageAlt,'image description',300),author:field(value.author,'author',160),language:value.language,body};
}
function snapshot(item:ArticleRecord):ArticleSnapshot {const {history,...rest}=item;return structuredClone(rest);}
export function detectedMime(bytes:Uint8Array){const text=(a:number,b:number)=>new TextDecoder().decode(bytes.slice(a,b));if(bytes[0]===137&&text(1,4)==='PNG'&&bytes[4]===13&&bytes[5]===10&&bytes[6]===26&&bytes[7]===10)return 'image/png';if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';if(text(0,4)==='RIFF'&&text(8,12)==='WEBP')return 'image/webp';return '';}
export async function cms(request:Request,env:Env):Promise<Response>{
 try {
 const url=new URL(request.url),path=url.pathname.replace(/\/$/,''),method=request.method;
 if(path==='/api/admin/login'&&method==='POST')return await passwordLogin(request,env);
 if(path==='/api/admin/logout'&&method==='POST')return await passwordLogout(request,env);
 const admin=await isAdmin(request,env);
 if(path==='/api/admin/session'&&method==='GET')return json({authorized:admin,owner:!!ownerIdentity(request,env),passwordLogin:loginAvailable(env),localPreview:localPreview(request,env),signInUrl:'/signin-with-chatgpt?return_to=%2Fadmin',email:admin?(localPreview(request,env)?'Local preview':request.headers.get('oai-authenticated-user-email')):null});
 if(path.startsWith('/media/')&&['GET','HEAD'].includes(method)){
  const key=path.slice(7);if(!/^[a-f0-9-]{36}$/.test(key))throw new HttpError(404,'Image not found.');
  if(!admin){const {store}=await read(env);if(!store.items.some(item=>item.status==='published'&&item.published?.image===path))throw new HttpError(404,'Image not found.');}
  const image=await env.BUCKET.get('media/'+key);if(!image)throw new HttpError(404,'Image not found.');return new Response(method==='HEAD'?null:image.body,{headers:{'Content-Type':image.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
 }
 if(path==='/api/articles'&&method==='GET'){const {store}=await read(env);return json({items:store.items.filter(item=>item.status==='published'&&item.published).sort((a,b)=>(b.publishedAt||'').localeCompare(a.publishedAt||'')).map(item=>item.published)});}
 if(path.startsWith('/api/articles/')&&method==='GET'){const slug=path.slice(14);const {store}=await read(env);const item=store.items.find(item=>item.status==='published'&&item.published?.slug===slug);if(!item)throw new HttpError(404,'Article not found.');return json({item:item.published});}
 if(!path.startsWith('/api/admin/'))throw new HttpError(404,'Not found.');
 if(!admin)throw new HttpError(403,'Sign in to the Zarvan admin panel with your username and password.');
 if(!['GET','HEAD'].includes(method)&&(request.headers.get('origin')!==url.origin||request.headers.get('sec-fetch-site')==='cross-site'||request.headers.get('x-zarvan-editor')!=='1'))throw new HttpError(403,'Submit changes from the Zarvan admin panel.');
 if(path==='/api/admin/articles'&&method==='GET'){const {store}=await read(env);return json({items:store.items});}
 if(path==='/api/admin/backup'&&method==='GET'){const {store}=await read(env);return new Response(JSON.stringify({format:'zarvan-articles-v1',exportedAt:new Date().toISOString(),...store},null,2),{headers:{'Content-Type':'application/json','Content-Disposition':'attachment; filename="Zarvan_Articles_Backup.json"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});}
 if(path==='/api/admin/media'&&method==='POST'){
  const buffer=await bytes(request,5*1024*1024),mime=detectedMime(buffer);if(!mime||buffer.length<16)throw new HttpError(415,'Upload a JPEG, PNG or WebP image, up to 5 MB. SVG and other file types are not accepted.');
  const id=crypto.randomUUID();await env.BUCKET.put('media/'+id,buffer,{httpMetadata:{contentType:mime}});return json({url:'/media/'+id},201);
 }
 if(path==='/api/admin/articles'&&method==='POST'){
  const data=await input(request),{object,store}=await read(env);const action=data.action;if(!['save','publish','unpublish','archive','restore'].includes(action))throw new HttpError(400,'Unknown action.');
  const previous=store.items.find(item=>item.id===data.id);if(data.id&&!previous)throw new HttpError(404,'Article not found.');if(previous&&data.version!==previous.version)throw new HttpError(409,'This article changed in another session. Reload the article before saving.');
  if(!previous&&!['save','publish'].includes(action))throw new HttpError(400,'Save this article first.');if(!previous&&store.items.length>=200)throw new HttpError(400,'The article limit has been reached.');
  const now=new Date().toISOString(),by=localPreview(request,env)?'Local preview':request.headers.get('oai-authenticated-user-id')!;
  let item:ArticleRecord=previous?structuredClone(previous):{id:crypto.randomUUID(),draft:validateDoc(data.doc),published:null,status:'draft',version:0,updatedAt:now,publishedAt:null,history:[]};
  if(action==='restore') {const revision=item.history.find(entry=>entry.revision===data.revision);if(!revision)throw new HttpError(404,'Revision not found.');item.draft=structuredClone(revision.snapshot.draft);item.status=item.published?'published':'draft';}
  if(action==='save'||action==='publish')item.draft=validateDoc(data.doc);
  if(store.items.some(other=>other.id!==item.id&&(other.draft.slug===item.draft.slug||other.published?.slug===item.draft.slug)))throw new HttpError(409,'That web address belongs to another article. Choose a different address.');
  if(action==='publish'){
   if(!item.draft.body.length||!item.draft.summary||!item.draft.date||!item.draft.kind)throw new HttpError(400,'Add article text, a summary, a category and a date before publishing.');
   if(item.draft.image&&!item.draft.imageAlt)throw new HttpError(400,'Add a description for the cover image.');
   if(item.draft.image.startsWith('/media/')&&!await env.BUCKET.get(item.draft.image.slice(1)))throw new HttpError(400,'The cover image is missing. Upload it again.');
   item.published=structuredClone(item.draft);item.status='published';item.publishedAt=now;
  }else if(action==='unpublish'){item.published=null;item.status='draft';item.publishedAt=null;}
  else if(action==='archive'){item.published=null;item.status='archived';item.publishedAt=null;}
  else if(action==='save'&&item.status==='archived')item.status='draft';
  if(previous)item.history=[{revision:previous.version,at:now,by,action,snapshot:snapshot(previous)},...item.history].slice(0,10);
  item.version=(previous?.version??0)+1;item.updatedAt=now;
  store.items=[item,...store.items.filter(other=>other.id!==item.id)];await commit(env,store,object);return json({item},previous?200:201);
 }
 throw new HttpError(405,'Method not allowed.');
 }catch(error){if(error instanceof HttpError)return json({error:error.message},error.status);console.error('Article request failed',error instanceof Error?error.message:'unknown');return json({error:'Unable to complete this request. Your changes have not been confirmed. Please try again.'},500);}
}
