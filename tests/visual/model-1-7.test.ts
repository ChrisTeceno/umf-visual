// SPDX-License-Identifier: MIT OR Apache-2.0
import {expect,test} from 'bun:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createVisualDocument,inspectVisual,upgradeVisualDocument,type Visual} from '../../src/extensions/visual';
import {compilePresentation,renderTimelineSvg} from '../../src/presentation';

const hash=(path:string)=>createHash('sha256').update(readFileSync(path)).digest('hex');
const plain:Visual={
 id:'v',kind:'flow',form:'architecture',question:'q',
 groups:[{id:'g',label:'G',role:'zone',tier:1}],
 nodes:[{id:'a',label:'A',group:'g',parts:[{id:'p',label:'P'}]},{id:'b',label:'B',group:'g'}],
 edges:[{id:'e',from:'a#p',to:'b'}]
};

test('1.6.0 stays frozen as released',()=>{
 const frozen=JSON.parse(readFileSync('spec/extensions/visual/1.6.0/schema.json','utf8')),manifest=JSON.parse(readFileSync('spec/extensions/visual/1.6.0/package.json','utf8'));
 expect(frozen.$id).toBe('urn:umf:visual:1.6.0');expect(manifest.version).toBe('1.6.0');expect(manifest.schema).toEqual(frozen);
 expect(hash('spec/extensions/visual/1.6.0/schema.json')).toBe('211ee4c42877825185c243692ef1da3a865377ba60bb1f32f86e8c6efbaaface');
 expect(hash('spec/extensions/visual/1.6.0/package.json')).toBe('6804468fd54ef1d2af0ca04ca53a77d3c633bef04230622fc644a72002cc2494');
 expect(hash('src/extensions/visual/legacy-1-6.ts')).toBe('5fc82ef596f0e4bc36e2da76051112bfc656f9c65994604ebed6a6f25684f5d7');
});

test('a 1.6.0 architecture document upgrades to 1.7.0 unchanged',()=>{
 const old=createVisualDocument(plain,'test:up','1.6.0'),next=upgradeVisualDocument(old,'1.7.0');
 expect(next.vocabularies['umf.visual']!.version).toBe('1.7.0');expect(next.extensions).toEqual(old.extensions);
 expect(inspectVisual(next)).toMatchObject({valid:true,complete:true});
 expect(()=>upgradeVisualDocument(next,'1.6.0')).toThrow();
});

const worried:Visual={...plain,concerns:[
 {id:'c1',kind:'risk',text:'B has one instance.',detail:'A restart stops A.',scope:['b','e']},
 {id:'c2',kind:'question',text:'Who runs this?'}
]};
const codes=(visual:unknown,version:'1.6.0'|'1.7.0'='1.7.0')=>{try{createVisualDocument(visual as Visual,'test:c',version);return [];}catch(error){return (JSON.parse((error as Error).message) as {code:string;path:string}[]).map(d=>d.code+' '+d.path.replace('/extensions/umf.visual',''));}};

test('1.7.0 adds concerns that 1.6.0 does not read',()=>{
 expect(inspectVisual(createVisualDocument(worried,'test:c','1.7.0'))).toMatchObject({valid:true,complete:true});
 const old=createVisualDocument(plain,'test:old','1.6.0');
 const report=inspectVisual({...old,extensions:{'umf.visual':worried}} as unknown as typeof old);
 expect(report).toMatchObject({valid:true,complete:false});
 expect(report.diagnostics.map(d=>d.code)).toEqual(['VISUAL_UNKNOWN']);
});

test('concern ids are unique and a scope names existing boxes and lines',()=>{
 const scoped=(scope:string[])=>({...plain,concerns:[{id:'c',kind:'risk',text:'T',scope}]});
 expect(codes(scoped(['a','e']))).toEqual([]);
 expect(codes(scoped(['a','gone']))).toEqual(['VISUAL_REFERENCE /concerns/0/scope/1']);
 for(const id of ['g','p','c'])expect(codes(scoped([id])),id).toEqual(['VISUAL_REFERENCE /concerns/0/scope/0']);
 expect(codes({...plain,concerns:[{id:'a',kind:'risk',text:'T'}]}).join()).toContain('VISUAL_ID');
 expect(codes({...plain,concerns:[{id:'c',kind:'worry',text:'T'}]}).join()).toContain('EXTENSION_STRUCTURE');
 expect(codes({...plain,concerns:[{id:'c',kind:'risk'}]}).join()).toContain('EXTENSION_STRUCTURE');
 const state={id:'s',kind:'state',form:'machine',question:'q',nodes:[{id:'x',label:'X'},{id:'y',label:'Y'}],state:{initial:'x',transitions:[{id:'t',from:'x',to:'y',event:'go'}]},concerns:[{id:'c',kind:'question',text:'T',scope:['x','t']}]};
 expect(codes(state)).toEqual([]);
});

test('a presentation that does not draw concerns says so, and one without concerns is unchanged',()=>{
 const network:Visual={id:'n',kind:'flow',form:'network',question:'q',nodes:[{id:'a',label:'A'},{id:'b',label:'B'}],edges:[{id:'e',from:'a',to:'b'}]};
 const concerns:Visual['concerns']=[{id:'c',kind:'risk',text:'T',scope:['a']}];
 for(const backend of ['graphviz','mermaid','lini'] as const){
  const before=compilePresentation(createVisualDocument(network,'test:n','1.7.0'),{backend}),after=compilePresentation(createVisualDocument({...network,concerns},'test:n','1.7.0'),{backend});
  if(!before.ok||!after.ok)throw new Error(backend);
  expect(after.source).toBe(before.source);
  expect(before.omissions.some(o=>o.sourcePath.endsWith('/concerns'))).toBe(false);
  expect(after.omissions).toEqual([...before.omissions,{sourcePath:'/extensions/umf.visual/concerns',reason:'Concerns are not drawn by this form; they remain in the source document.'}]);
 }
 const history:Visual={id:'h',kind:'timeline',form:'history',question:'q',timeline:{scale:{kind:'date'},events:[{id:'x',label:'X',at:'2024-01-01'},{id:'y',label:'Y',at:'2024-02-01'}]},concerns:[{id:'c',kind:'question',text:'T'}]};
 const drawn=renderTimelineSvg(createVisualDocument(history,'test:h','1.7.0'));
 if(!drawn.ok)throw new Error(JSON.stringify(drawn.diagnostics));
 expect(drawn.omissions.map(o=>o.sourcePath)).toContain('/extensions/umf.visual/concerns');
});
