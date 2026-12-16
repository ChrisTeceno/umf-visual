// SPDX-License-Identifier: MIT OR Apache-2.0
import {expect,test} from 'bun:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createVisualDocument,inspectVisual,upgradeVisualDocument,type Visual} from '../../src/extensions/visual';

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
