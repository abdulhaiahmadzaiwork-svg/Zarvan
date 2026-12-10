/* Concept geometry only; no real reservoir depths or project data. */
export const layerCount = 6;
export const surface = (x:number) => .72 + .13 * Math.sin(x * 1.3) + .045 * Math.cos(x * 3.2);
export const boundary = (layer:number,x:number) => surface(x) - layer * .36 + .045 * Math.sin(x * 1.7 + layer * .7) * layer / layerCount;
export const callouts = [
 {id:'geology',label:'Geology',layer:4,anchor:[-1.1,boundary(4,-1.1),1.12],end:[30,370],detail:'Geological evidence, exploration planning and resource interpretation.'},
 {id:'economics',label:'Economics',layer:2,anchor:[1.2,boundary(2,1.2),1.12],end:[430,400],detail:'Development options, capital requirements and project economics.'},
 {id:'diligence',label:'Due Diligence',layer:3,anchor:[1.8,boundary(3,1.8),.6],end:[430,135],detail:'Independent review of technical evidence and project assumptions.'},
 {id:'esg',label:'E&S',layer:0,anchor:[-.7,boundary(0,-.7),.4],end:[30,100],detail:'Environmental and social considerations, from baseline studies to closure.'},
] as const;
export const earthTones = ['sand','clay','slate','sand-light','clay-dark','slate-dark'] as const;
export interface EarthPalette {gold:string;ivory:string;charcoal:string;strata:string[]}
