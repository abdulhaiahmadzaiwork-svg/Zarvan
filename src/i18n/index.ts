import english from './en.json';
export const languages=[{code:'en',label:'English',dir:'ltr',approved:true},{code:'ps',label:'پښتو',dir:'rtl',approved:false},{code:'fa',label:'دری',dir:'rtl',approved:false}] as const;
export const t=(key:string):string=>(english as Record<string,string>)[key]??'[MISSING: translation]';
