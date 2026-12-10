import type {Env} from './cms';
const SESSION_SECONDS=8*60*60;
const ITERATIONS=100000;
const encoder=new TextEncoder();
const hex=(bytes:ArrayBuffer|Uint8Array)=>Array.from(new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,'0')).join('');
const unhex=(value:string)=>new Uint8Array(value.match(/../g)!.map(byte=>parseInt(byte,16)));
export async function digest(value:string){return hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)));}
export async function hashPassword(password:string,salt=hex(crypto.getRandomValues(new Uint8Array(32)))){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const derived=await crypto.subtle.deriveBits({name:'PBKDF2',salt:unhex(salt),iterations:ITERATIONS,hash:'SHA-256'},key,256);
 return `pbkdf2-sha256:${ITERATIONS}:${salt}:${hex(derived)}`;
}
function configured(env:Env){return !!env.ADMIN_USERNAME&&/^pbkdf2-sha256:100000:[a-f0-9]{64}:[a-f0-9]{64}$/.test(env.ADMIN_PASSWORD_HASH||'');}
function local(request:Request,env:Env){return env.LOCAL_PREVIEW==='true'&&['127.0.0.1','localhost','[::1]'].includes(new URL(request.url).hostname);}
export function ownerIdentity(request:Request,env:Env){
 if(local(request,env))return 'local-preview-owner';
 const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email');
 return id&&email&&env.ADMIN_EMAIL&&email.toLowerCase()===env.ADMIN_EMAIL.toLowerCase()?id:null;
}
function cookieName(request:Request){return new URL(request.url).protocol==='https:'?'__Host-zarvan_admin':'zarvan_admin_preview';}
function tokenFrom(request:Request){const prefix=cookieName(request)+'=';const value=request.headers.get('cookie')?.split(';').map(part=>part.trim()).find(part=>part.startsWith(prefix))?.slice(prefix.length);return value&&/^[a-f0-9]{64}$/.test(value)?value:null;}
function cookie(request:Request,value:string,seconds:number){return `${cookieName(request)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${seconds}${new URL(request.url).protocol==='https:'?'; Secure':''}`;}
function json(value:unknown,status=200,extra:Record<string,string>={}){return Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...extra}});}
function sameOrigin(request:Request){return request.headers.get('origin')===new URL(request.url).origin&&request.headers.get('sec-fetch-site')!=='cross-site'&&request.headers.get('x-zarvan-editor')==='1';}
async function session(request:Request,env:Env){const owner=ownerIdentity(request,env),token=tokenFrom(request);if(!owner||!token||!configured(env))return null;const key='auth/sessions/'+await digest(token),object=await env.BUCKET.get(key);if(!object)return null;const data=JSON.parse(await object.text());if(data.owner!==owner||!Number.isFinite(data.expires)||data.expires<=Date.now()||data.credential!==await digest(env.ADMIN_PASSWORD_HASH!))return null;return {key,owner};}
export async function isAdmin(request:Request,env:Env){return Boolean(await session(request,env));}
export function loginAvailable(env:Env){return configured(env);}
export async function passwordLogin(request:Request,env:Env):Promise<Response>{
 if(!sameOrigin(request))return json({error:'Submit the login form from this website.'},403);
 const owner=ownerIdentity(request,env);if(!owner)return json({error:'Sign in with the website owner’s ChatGPT account first.'},403);
 if(!configured(env))return json({error:'Password login has not been configured.'},503);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'Expected JSON login data.'},415);
 const reader=request.body?.getReader();if(!reader)return json({error:'Enter your username and password.'},400);const chunks:Uint8Array[]=[];let total=0;
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>2048){await reader.cancel();return json({error:'Login data is too large.'},413);}chunks.push(value);}
 let input:any;try{const bytes=new Uint8Array(total);let offset=0;for(const value of chunks){bytes.set(value,offset);offset+=value.length;}input=JSON.parse(new TextDecoder().decode(bytes));}catch{return json({error:'Invalid login data.'},400);}
 if(typeof input?.username!=='string'||input.username.length>100||typeof input.password!=='string'||encoder.encode(input.password).length>512)return json({error:'Incorrect username or password.'},401);
 const now=Date.now(),rateKey='auth/attempts/'+await digest(owner),rate=await env.BUCKET.get(rateKey);const prior=rate?JSON.parse(await rate.text()):null;
 const attempts=prior&&prior.until>now?prior:{count:0,until:now+15*60*1000};
 if(attempts.count>=8)return json({error:'Too many login attempts. Please try again in 15 minutes.'},429,{'Retry-After':String(Math.max(1,Math.ceil((attempts.until-now)/1000)))});
 attempts.count+=1;const saved=await env.BUCKET.put(rateKey,JSON.stringify(attempts),{onlyIf:rate?{etagMatches:rate.etag}:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}});
 if(!saved)return json({error:'Another login request is running. Please try again shortly.'},429,{'Retry-After':'2'});
 const expected=env.ADMIN_PASSWORD_HASH!,salt=expected.split(':')[2]!,actual=await hashPassword(input.password,salt);
 let mismatch=actual.length^expected.length;for(let i=0;i<expected.length;i++)mismatch|=expected.charCodeAt(i)^(actual.charCodeAt(i)||0);
 if(input.username!==env.ADMIN_USERNAME||mismatch!==0)return json({error:'Incorrect username or password.'},401);
 const token=hex(crypto.getRandomValues(new Uint8Array(32))),key='auth/sessions/'+await digest(token);
 await env.BUCKET.put(key,JSON.stringify({owner,expires:now+SESSION_SECONDS*1000,credential:await digest(expected)}),{httpMetadata:{contentType:'application/json'}});
 // Revoke the session this browser is replacing, when present.
 const old=await session(request,env);if(old)await env.BUCKET.put(old.key,JSON.stringify({owner,expires:0}),{httpMetadata:{contentType:'application/json'}});
 return json({authorized:true},200,{'Set-Cookie':cookie(request,token,SESSION_SECONDS)});
}
export async function passwordLogout(request:Request,env:Env){
 if(!sameOrigin(request))return json({error:'Submit changes from the Zarvan admin panel.'},403);
 const current=await session(request,env);if(current)await env.BUCKET.put(current.key,JSON.stringify({owner:current.owner,expires:0}),{httpMetadata:{contentType:'application/json'}});
 return json({authorized:false},200,{'Set-Cookie':cookie(request,'',0)});
}
