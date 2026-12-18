import {test,expect} from 'bun:test';
import {boundaryIssues} from '../scripts/check-source';

test('only the native renderer entry may import its pinned runtime manifest',()=>{
 const source="import pin from '../../spec/interchange/lini-runtime.json';";
 expect(boundaryIssues(source,'src/renderers/lini.ts')).toEqual([]);
 expect(boundaryIssues(source,'src/extensions/index.ts')).toHaveLength(1);
 expect(boundaryIssues("import {SaxesParser} from 'saxes';",'src/renderers/lini.ts')).toEqual([]);
 expect(boundaryIssues("import {SaxesParser} from 'saxes';",'src/presentation/index.ts')).toHaveLength(1);
});
test('boundary rejects private SDK and sibling source imports',()=>{
 expect(boundaryIssues("import {Registry} from '@umf/core';")).toEqual([]);
 expect(boundaryIssues("import x from '@umf/core/src/registry';")).toHaveLength(1);
 expect(boundaryIssues("import x from '../../umf/src/index';")).toHaveLength(1);
 expect(boundaryIssues("export * from '@umf/core';")).toHaveLength(1);
 expect(boundaryIssues("import x from '../../adapters/miro/index.js';",'src/extensions/visual/index.ts')).toContain('Vocabulary cannot depend on adapters');
});
test('portable ZIP/XML dependencies are confined to the PowerPoint adapter',()=>{
 for(const name of ['fflate','saxes']){
  expect(boundaryIssues(`import x from '${name}';`,'src/adapters/powerpoint/package.ts')).toEqual([]);
  expect(boundaryIssues(`import x from '${name}';`,'src/extensions/visual/index.ts')).toHaveLength(1);
  expect(boundaryIssues(`import x from '${name}';`,'src/adapters/google-slides/index.ts')).toHaveLength(1);
 }
 expect(boundaryIssues("import x from 'node:fs';",'src/adapters/powerpoint/package.ts')).toHaveLength(1);
});
test('Node APIs are confined to the source path check, which no portable module imports',()=>{
 const source="import {execFile} from 'node:child_process';";
 expect(boundaryIssues(source,'src/node/source-paths.ts')).toEqual([]);
 for(const file of ['src/index.ts','src/extensions/visual/index.ts','src/presentation/index.ts','src/node/other.ts'])expect(boundaryIssues(source,file)).toHaveLength(1);
 expect(boundaryIssues("export * from '../node/source-paths';",'src/presentation/index.ts')).toContain('Portable source cannot depend on Node-only modules');
});
