import { useQuery } from '@tanstack/react-query';
export interface ArticleDoc {slug:string;title:string;summary:string;kind:string;date:string;read:string;image:string;imageAlt:string;author:string;language:'en'|'fa'|'ps';body:string[]}
export interface ArticleRevision {revision:number;at:string;by:string;action:string;snapshot:ArticleSnapshot}
export interface ArticleSnapshot {id:string;draft:ArticleDoc;published:ArticleDoc|null;status:'draft'|'published'|'archived';version:number;updatedAt:string;publishedAt:string|null}
export interface ArticleRecord extends ArticleSnapshot {history:ArticleRevision[]}
export async function api<T>(path:string, init:RequestInit={}):Promise<T>{
 const response=await fetch(path,{...init,headers:{'X-Zarvan-Editor':'1',...init.headers},credentials:'same-origin',cache:'no-store'});
 const data=await response.json(); if(!response.ok)throw new Error(data.error||'The request failed. Please try again.');return data as T;
}
export async function fetchArticles():Promise<ArticleDoc[]>{return (await api<{items:ArticleDoc[]}>('/api/articles')).items;}
export function useArticles(){return useQuery({queryKey:['articles'],queryFn:fetchArticles,staleTime:0,retry:1});}
export function emptyArticle():ArticleDoc{return {slug:'',title:'',summary:'',kind:'Article',date:new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kabul'}).format(new Date()),read:'',image:'',imageAlt:'',author:'',language:'en',body:['']};}
