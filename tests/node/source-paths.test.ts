// SPDX-License-Identifier: MIT OR Apache-2.0
import {afterAll,beforeAll,describe,expect,it} from 'bun:test';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createVisualDocument,type Visual} from '../../src/extensions/visual';
import {checkSourcePaths} from '../../src/node/source-paths';

let repo='';
const git=(...args:string[])=>execFileSync('git',['-C',repo,'-c','user.name=Test','-c','user.email=test@example.com','-c','commit.gpgsign=false','-c','core.hooksPath=/dev/null',...args],{encoding:'utf8'}).trim();
const put=(path:string)=>{mkdirSync(join(repo,path,'..'),{recursive:true});writeFileSync(join(repo,path),'x\n');};
beforeAll(()=>{
 repo=mkdtempSync(join(tmpdir(),'umf-visual-source-paths-'));
 git('init','-q');
 for(const path of ['README.md','shop/src/cart.ts','shop/src/été.ts','docs/two words.md','pages/[id].tsx'])put(path);
 git('add','-A');git('commit','-qm','one');git('tag','first');
 put('shop/src/later.ts');git('add','-A');git('commit','-qm','two');
 put('shop/src/uncommitted.ts');
});
afterAll(()=>rmSync(repo,{recursive:true,force:true}));

const doc=(artifacts:string[],rest:Partial<Visual>={})=>createVisualDocument({id:'shop',kind:'flow',form:'architecture',question:'q',
 groups:[{id:'z',label:'Zone',role:'zone',tier:1}],nodes:[{id:'web',label:'Web shop',group:'z',artifacts},{id:'store',label:'Order store',group:'z'}],...rest},'test:shop','1.6.0');
const statuses=async(artifacts:string[],revision='HEAD')=>{
 const result=await checkSourcePaths(doc(artifacts),{repository:repo,revision});
 if(!result.ok)throw new Error(JSON.stringify(result.diagnostics));
 return Object.fromEntries(result.entries.map(e=>[e.artifact,e.status]));
};

describe('source path check',()=>{
 it('finds files and folders at the revision and reports the ones that are not there',async()=>{
  expect(await statuses(['README.md','shop/src/cart.ts','./shop/src/cart.ts','shop/src/','shop/src/cart.ts:12','shop/src/cart.ts:12-20','README.md#setup','shop/src/été.ts','docs/two words.md','pages/[id].tsx'])).toEqual({
   'README.md':'found','shop/src/cart.ts':'found','./shop/src/cart.ts':'found','shop/src/':'found','shop/src/cart.ts:12':'found','shop/src/cart.ts:12-20':'found','README.md#setup':'found','shop/src/été.ts':'found','docs/two words.md':'found','pages/[id].tsx':'found'});
  expect(await statuses(['shop/src/gone.ts','shop/old','warehouse/pick.ts','.github/workflows/ci.yml','shop/src/uncommitted.ts'])).toEqual({
   'shop/src/gone.ts':'missing','shop/old':'missing','warehouse/pick.ts':'missing','.github/workflows/ci.yml':'missing','shop/src/uncommitted.ts':'missing'});
  expect(await statuses(['shop/src/later.ts'])).toEqual({'shop/src/later.ts':'found'});
  expect(await statuses(['shop/src/later.ts'],'first')).toEqual({'shop/src/later.ts':'missing'});
 });
 it('reads dot segments and a trailing slash the way a path is read, and does not call a pattern missing',async()=>{
  expect(await statuses(['shop/./src/cart.ts','shop/src/./cart.ts:12','./shop/./src/','shop//src/cart.ts','shop/src/.//'])).toEqual({
   'shop/./src/cart.ts':'found','shop/src/./cart.ts:12':'found','./shop/./src/':'found','shop//src/cart.ts':'found','shop/src/.//':'found'});
  // a trailing slash names a folder: a file is not found by it, and a path that is nowhere stays missing
  expect(await statuses(['shop/src/cart.ts/','shop/src/gone/'])).toEqual({'shop/src/cart.ts/':'not-checked','shop/src/gone/':'missing'});
  const result=await checkSourcePaths(doc(['shop/src/cart.ts/']),{repository:repo,revision:'HEAD'});
  expect(result).toMatchObject({ok:true,entries:[{status:'not-checked',reason:'Names a folder, but this is a file.'}]});
  // a pattern or a set of names is unchecked, unless a file with exactly that name is there
  expect(await statuses(['shop/src/[ac]art.ts','shop/src/c[a]rt.ts','shop/src/cart.ts[0]','pages/[id].tsx','pages/[slug].tsx'])).toEqual({
   'shop/src/[ac]art.ts':'not-checked','shop/src/c[a]rt.ts':'not-checked','shop/src/cart.ts[0]':'not-checked','pages/[id].tsx':'found','pages/[slug].tsx':'not-checked'});
  expect(await statuses(['/shop/src/cart.ts','/./shop/src/cart.ts'])).toEqual({'/shop/src/cart.ts':'not-checked','/./shop/src/cart.ts':'not-checked'});
 });
 it('does not call free text missing',async()=>{
  const free=['Checkout team','https://example.com/a/b.ts','s3://bucket/key.json','mailto:shop@example.com','/etc/hosts','~/notes.md','../other/file.ts','shop/**/*.ts','orders.daily_totals','payments/checkout','example.com/docs/page.html','C:\\shop\\a.ts'];
  expect(Object.values(await statuses(free))).toEqual(free.map(()=>'not-checked'));
  const result=await checkSourcePaths(doc(['Checkout team']),{repository:repo,revision:'HEAD'});
  expect(result).toMatchObject({ok:true,entries:[{status:'not-checked',reason:'Free text.'}]});
 });
 it('covers groups, nodes, and edges and points at each citation',async()=>{
  const result=await checkSourcePaths(doc(['README.md'],{
   groups:[{id:'z',label:'Zone',role:'zone',tier:1,artifacts:['shop/gone.yaml']}],
   edges:[{id:'save',from:'web',to:'store',artifacts:['Runbook','shop/src/cart.ts']}]}),{repository:join(repo,'shop'),revision:'first'});
  expect(result).toEqual({ok:true,commit:git('rev-parse','first'),entries:[
   {sourcePath:'/extensions/umf.visual/groups/0/artifacts/0',artifact:'shop/gone.yaml',status:'missing',path:'shop/gone.yaml'},
   {sourcePath:'/extensions/umf.visual/nodes/0/artifacts/0',artifact:'README.md',status:'found',path:'README.md'},
   {sourcePath:'/extensions/umf.visual/edges/0/artifacts/0',artifact:'Runbook',status:'not-checked',reason:'A bare name that is not at the top of the repository.'},
   {sourcePath:'/extensions/umf.visual/edges/0/artifacts/1',artifact:'shop/src/cart.ts',status:'found',path:'shop/src/cart.ts'}
  ]});
 });
 it('refuses an option, an unknown revision, and a directory outside git, and never runs a shell',async()=>{
  const code=async(repository:string,revision:string)=>{const r=await checkSourcePaths(doc(['README.md']),{repository,revision});return r.ok?'ok':r.diagnostics[0]!.code;};
  const marker=join(repo,'marker');
  for(const revision of ['--output='+marker,'-h','','nope','HEAD; touch '+marker,'$(touch '+marker+')'])expect(await code(repo,revision),revision).toBe('SOURCE_PATH_REVISION');
  expect(existsSync(marker)).toBe(false);
  const outside=mkdtempSync(join(tmpdir(),'umf-visual-no-git-'));
  try{expect(await code(outside,'HEAD')).toBe('SOURCE_PATH_REPOSITORY');}finally{rmSync(outside,{recursive:true,force:true});}
  expect(await code(join(repo,'absent'),'HEAD')).toBe('SOURCE_PATH_REPOSITORY');
 });
});
