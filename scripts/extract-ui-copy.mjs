import ts from 'typescript';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {globSync} from 'node:fs';
const dictionary=existsSync('src/i18n/en.json')?JSON.parse(readFileSync('src/i18n/en.json','utf8')):{};
const files=[...globSync('src/components/home/*.tsx'),'src/components/DataIntelligenceHero.tsx','src/components/Shell.tsx','src/components/Breadcrumbs.tsx','src/components/LanguageSwitcher.tsx',...globSync('src/routes/*.tsx')].filter(f=>!f.endsWith('admin.tsx'));
for(const file of files){const text=readFileSync(file,'utf8');const ast=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);let changed=false;
 const call=value=>{const key='ui_'+createHash('sha1').update(value).digest('hex').slice(0,12);dictionary[key]=value;changed=true;return ts.factory.createCallExpression(ts.factory.createIdentifier('t'),undefined,[ts.factory.createStringLiteral(key)]);};
 const result=ts.transform(ast,[ctx=>root=>ts.visitNode(root,function visit(node){
  if(ts.isJsxText(node)){const value=node.text.replace(/\s+/g,' ');if(!value.trim())return node;return ts.factory.createJsxExpression(undefined,call(value));}
  if(ts.isJsxAttribute(node)&&['aria-label','alt','placeholder'].includes(node.name.getText(ast))&&node.initializer&&ts.isStringLiteral(node.initializer)&&node.initializer.text){return ts.factory.updateJsxAttribute(node,node.name,ts.factory.createJsxExpression(undefined,call(node.initializer.text)));}
  return ts.visitEachChild(node,visit,ctx);
 })]);
 if(changed){const path=file.startsWith('src/components/home/')?'../../i18n':file.startsWith('src/components/')?'../i18n':'../i18n';writeFileSync(file,`import {t} from '${path}';\n`+ts.createPrinter().printFile(result.transformed[0]));}result.dispose();}
writeFileSync('src/i18n/en.json',JSON.stringify(dictionary,null,2)+'\n');
