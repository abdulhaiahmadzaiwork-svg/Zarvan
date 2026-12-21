import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import path from 'node:path';
import {createHash,randomBytes} from 'node:crypto';
import type {Plugin} from 'vite';
import { hashPassword } from '../worker/auth';
import {cms,type Bucket,type StoredObject,type Env} from '../worker/cms';
export function localCms():Plugin {
 const directory=path.resolve('.sites-runtime/cms');let queue=Promise.resolve();
 // Local preview password: set LOCAL_PREVIEW_PASSWORD, or a one-off password is generated and printed when the dev server starts.
 const localPassword=process.env['LOCAL_PREVIEW_PASSWORD']||randomBytes(12).toString('base64url');
 const localHash=hashPassword(localPassword);
 const file=(key:string)=>path.join(directory,Buffer.from(key).toString('base64url')+'.json');
 const bucket:Bucket={async get(key){try{const record=JSON.parse(await readFile(file(key),'utf8'));const data=Buffer.from(record.bytes,'base64');return {etag:record.etag,httpMetadata:record.httpMetadata,body:new Response(data).body!,async text(){return data.toString('utf8');},async arrayBuffer(){return new Uint8Array(data).buffer;}} as StoredObject;}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return null;throw e;}},async put(key,value,options){let result:unknown;const operation=queue.then(async()=>{const current=await bucket.get(key);if(options?.onlyIf?.etagMatches&&options.onlyIf.etagMatches!==current?.etag){result=null;return;}if(options?.onlyIf?.etagDoesNotMatch==='*'&&current){result=null;return;}const data=typeof value==='string'?Buffer.from(value):Buffer.from(value as Uint8Array);const etag=createHash('sha256').update(data).digest('hex');await mkdir(directory,{recursive:true});const temp=file(key)+'.tmp';await writeFile(temp,JSON.stringify({bytes:data.toString('base64'),etag,httpMetadata:options?.httpMetadata}));await rename(temp,file(key));result={etag};});queue=operation.catch(()=>{});await operation;return result;}};
 return {name:'zarvan-local-publishing',configureServer(server){if(!process.env['LOCAL_PREVIEW_PASSWORD'])server.config.logger.info('Local Publishing Studio: username local.admin, password '+localPassword+' (set LOCAL_PREVIEW_PASSWORD to fix it)');server.middlewares.use(async(req,res,next)=>{
  const pathname=(req.url||'').split('?')[0]!;if(!pathname.startsWith('/api/')&&!pathname.startsWith('/media/')){next();return;}
  try{const headers=new Headers();for(const [key,value] of Object.entries(req.headers)){if(value)headers.set(key,Array.isArray(value)?value.join(','):value);}
  const host=req.headers.host||'127.0.0.1:4173';const chunks:Buffer[]=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>6*1024*1024){res.statusCode=413;res.end('File too large');return;}chunks.push(Buffer.from(chunk));}
  const body=Buffer.concat(chunks);const request=new Request('http://'+host+req.url,{method:req.method||'GET',headers,...(body.length?{body}: {})});
  const env={BUCKET:bucket,LOCAL_PREVIEW:'true',ADMIN_USERNAME:'local.admin',ADMIN_PASSWORD_HASH:await localHash,ASSETS:{fetch:async()=>new Response('',{status:404})}} satisfies Env;
  const response=await cms(request,env);res.statusCode=response.status;response.headers.forEach((value,key)=>res.setHeader(key,value));res.end(Buffer.from(await response.arrayBuffer()));
  }catch(e){server.config.logger.error(String(e));res.statusCode=500;res.end(JSON.stringify({error:'Local preview request failed.'}));}
 });}};
}
