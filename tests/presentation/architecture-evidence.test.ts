// SPDX-License-Identifier: MIT OR Apache-2.0
import {expect,test} from 'bun:test';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {createVisualDocument,getVisual,inspectVisual,readVisualDocument,upgradeVisualDocument,writeVisualDocument,type Visual} from '../../src/extensions/visual';
import {renderArchitectureHtml,renderArchitectureSvg} from '../../src/presentation';
import watershed from '../../fixtures/visual/architecture/watershed-monitoring.json';

const visual=getVisual(readVisualDocument(JSON.stringify(watershed),'json'));
const make=(v=visual)=>createVisualDocument(v,'test:'+v.id,'1.7.0');

test('evidence states resolve within their document and round-trip in 1.7.0',()=>{
 const doc=make();
 expect(inspectVisual(doc)).toMatchObject({valid:true,complete:true});
 expect(getVisual(readVisualDocument(writeVisualDocument(doc,'json'),'json'))).toEqual(visual);
 const old=createVisualDocument(visual,'test:old','1.6.0');
 expect(inspectVisual(old)).toMatchObject({valid:true,complete:false});
 expect(inspectVisual(old).diagnostics).toContainEqual(expect.objectContaining({code:'VISUAL_UNKNOWN',path:'/extensions/umf.visual/evidenceStates'}));
 expect(getVisual(upgradeVisualDocument(old,'1.7.0'))).toEqual(visual);
 const undeclared={...visual};
 delete undeclared.evidenceStates;
 expect(()=>make(undeclared)).toThrow('VISUAL_REFERENCE');
 expect(()=>make({...visual,evidenceStates:[...visual.evidenceStates!,visual.evidenceStates![0]!]})).toThrow('VISUAL_ID');
 expect(()=>make({...visual,form:'zoned'})).toThrow('Only flow/architecture declares evidence states');
});

test('evidence marks render in standalone SVG alongside maturity',()=>{
 for(const compact of [false,true]){
  const result=renderArchitectureSvg(make(),{width:640,compact});
  if(!result.ok)throw Error(JSON.stringify(result.diagnostics));
  for(const {id,label,mark} of visual.evidenceStates!){
   expect(result.svg).toContain(`class="uxb-evidence-state" data-evidence-state="${id}"><title>${label}</title>`);
   expect(result.svg).toContain(`>${mark}</text>`);
  }
  expect(result.svg).toContain('class="uxb-maturity" data-maturity="beta"');
 }
});

test('evidence filters count nodes per view and apply to exported files',async()=>{
 const second:Visual={id:'alternate-view',kind:'flow',form:'architecture',question:visual.question,title:'Alternate view',
  evidenceStates:[{id:'planned',label:'Awaiting permit',mark:'Permit'}],
  nodes:[{id:'permit',label:'Permit office',group:'field',evidenceState:'planned'}],groups:[visual.groups![0]!]};
 const result=renderArchitectureHtml([make(),make(second)]);
 if(!result.ok)throw Error(JSON.stringify(result.diagnostics));
 expect(result.views[0]!.omissions).toContainEqual(expect.objectContaining({
  sourcePath:'/extensions/umf.visual/nodes/0/evidenceState'
 }));
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:400,height:900},colorScheme:'light',acceptDownloads:true});
  await page.route('https://arch.test/**',route=>route.fulfill({contentType:'text/html',body:result.html}));
  await page.goto('https://arch.test/evidence.html');
  const node=(id:string)=>page.locator(`.uxb-node[data-id="${id}"]`);
  const mark=(id:string)=>node(id).locator('.uxb-evidence-state text');
  const filter=page.locator('#arch-maturity > summary');
  const panel=page.locator('#arch-maturity-panel');
  const planned=panel.locator('[data-evidence-stage="planned"]');
  const download=async(ext:string)=>{
   await page.locator('#arch-download > summary').click();
   const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#arch-download-'+ext).click()]);
   return readFileSync(await file.path());
  };
  await filter.click();
  for(const {id,label} of visual.evidenceStates!){
   const row=panel.locator('label',{has:page.locator(`[data-evidence-stage="${id}"]`)});
   expect(await row.innerText()).toContain(label);
   expect(await row.locator('.arch-count').textContent()).toBe(id==='verified'?'2':'1');
  }
  expect(await mark('gauge').isVisible()).toBe(true);
  await planned.uncheck();
  expect(await node('sampler').isHidden()).toBe(true);
  expect(await page.locator('.uxb-edge[data-id="sample"]').isHidden()).toBe(true);
  expect(await panel.locator('[data-maturity-stage="planned"]').isChecked()).toBe(true);
  expect(await node('store').isVisible()).toBe(true);
  expect(new URL(page.url()).searchParams.get('hide-evidence')).toBe('planned');
  await page.reload();
  expect(await node('sampler').isHidden()).toBe(true);
  await page.locator('[data-view-tab="1"]').click();
  if(!await panel.isVisible())await filter.click();
  expect(await panel.innerText()).toContain('Awaiting permit');
  expect(await planned.isChecked()).toBe(true);
  await page.locator('[data-view-tab="0"]').click();
  expect(await node('sampler').isHidden()).toBe(true);
  if(await panel.isVisible())await filter.click();
  const lightInk=await mark('store').evaluate(el=>getComputedStyle(el).fill);
  await page.locator('button[data-theme="dark"]').click();
  expect(await mark('store').evaluate(el=>getComputedStyle(el).fill)).not.toBe(lightInk);
  const svg=(await download('svg')).toString();
  expect(svg).toContain('>Pending</text>');
  expect(svg).not.toContain('Water sampler');
  const png=await download('png');
  expect(png.subarray(1,4).toString()).toBe('PNG');
  await mark('store').evaluate(el=>el.remove());
  expect((await download('png')).equals(png)).toBe(false);
  const pptx=(await download('pptx')).toString('latin1');
  expect(pptx).toContain('Evidence states are not drawn in this PowerPoint.');
  expect(pptx).not.toContain('name="node:sampler"');
 }finally{
  await browser.close();
 }
},45_000);
