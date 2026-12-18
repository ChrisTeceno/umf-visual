// SPDX-License-Identifier: MIT OR Apache-2.0
// Follow-up to the owner review of #40: each test fails on `ed8d9fe` without the fix named in its title.
import {describe,expect,it} from 'bun:test';
import {readFileSync} from 'node:fs';
import {chromium,type Browser,type Page} from 'playwright';
import type {Document} from '@umf/core';
import {createVisualDocument,getVisual,type Visual} from '../../src/extensions/visual';
import {renderArchitectureHtml} from '../../src/presentation';

const aiqInt=()=>JSON.parse(readFileSync('fixtures/visual/architecture/aiq-studio-internals.json','utf8')) as Document;
const portal=()=>JSON.parse(readFileSync('fixtures/visual/architecture/portal-platform.json','utf8')) as Document;
const aiqEco=()=>JSON.parse(readFileSync('fixtures/visual/architecture/aiq-studio-ecosystem.json','utf8')) as Document;
/** A line one way, a line with no direction, and a line both ways, each beside a box that has the others. */
const lines:Visual={id:'lines',kind:'flow',form:'architecture',title:'Lines',question:'Who talks to whom?',
 groups:[{id:'z',label:'Zone',role:'zone',tier:1}],
 nodes:[{id:'web',label:'Web shop',group:'z'},{id:'cart',label:'Cart',group:'z'},{id:'store',label:'Order store',group:'z'},{id:'audit',label:'Audit log',group:'z'}],
 edges:[{id:'fill',from:'web',to:'cart',label:'adds item'},{id:'tie',from:'cart',to:'store',directed:false},{id:'sync',from:'store',to:'audit',bidirectional:true}]};
const standalone=(doc:Document)=>{const page=renderArchitectureHtml(doc,{mode:'standalone'});expect(page.ok).toBe(true);if(!page.ok)throw new Error(JSON.stringify(page.diagnostics));return page.html;};
/** A page in a fresh window; `tab.errors` lists what the page threw or logged as an error. */
async function open(browser:Browser,html:string,width:number,height:number,touch=false){
 const tab=await (await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})).newPage() as Page&{errors:string[]};
 tab.errors=[];
 tab.on('pageerror',e=>tab.errors.push(String(e)));
 tab.on('console',m=>{if(m.type()==='error')tab.errors.push(m.text());});
 await tab.setContent(html,{waitUntil:'load'});
 return tab;
}
/** The same, at an address, so the page can read and rewrite its own query. */
async function openAt(browser:Browser,html:string,query:string,width:number,height:number){
 const tab=await (await browser.newContext({viewport:{width,height}})).newPage() as Page&{errors:string[]};
 tab.errors=[];
 tab.on('pageerror',e=>tab.errors.push(String(e)));
 tab.on('console',m=>{if(m.type()==='error')tab.errors.push(m.text());});
 await tab.route('https://arch.test/**',route=>route.fulfill({contentType:'text/html',body:html}));
 await tab.goto('https://arch.test/page.html'+query);
 return tab;
}

describe('architecture page: owner review of #40',()=>{
 it('shows what a selected rule is about on a phone, clear of the panel, whichever of selecting and zooming comes first',async()=>{
  const html=standalone(aiqEco()),rules=getVisual(aiqEco()).invariants!.filter(rule=>rule.scope?.length);
  expect(rules.length).toBe(4);
  const browser=await chromium.launch({headless:true});
  try{
   for(const order of ['select, then zoom','zoom, then select']){
    for(const rule of rules){
     const tab=await open(browser,html,390,800,true);
     /** How many of the boxes the rule names have their middle in the card, above the docked panel. */
     const seen=()=>tab.evaluate(ids=>{
      const card=document.querySelector('.arch-canvas-card')!.getBoundingClientRect(),panel=document.getElementById('arch-inspector')!.getBoundingClientRect(),floor=panel.left>=card.right?innerHeight:Math.min(innerHeight,panel.top);
      return ids.filter(id=>{
       const q=document.querySelector('.arch-view.is-active .uxb-node[data-id="'+id+'"]')?.getBoundingClientRect();
       if(!q)return false;
       const x=q.left+q.width/2,y=q.top+q.height/2;
       return x>card.left&&x<card.right&&y>Math.max(card.top,0)&&y<Math.min(card.bottom,floor);
      }).length;
     },rule.scope!);
     const zoom=(kind:string)=>tab.locator('[data-zoom="'+kind+'"]').click({force:true});
     if(order==='zoom, then select')for(let i=0;i<5;i++)await zoom('in');
     await tab.locator('[data-inv="'+rule.id+'"]').click();
     expect([order,rule.id,'select',(await seen())>0].join(' ')).toBe([order,rule.id,'select',true].join(' '));
     for(const kind of ['in','in','in','in','in','out','out','fit']){
      await zoom(kind);
      expect([order,rule.id,kind,(await seen())>0].join(' ')).toBe([order,rule.id,kind,true].join(' '));
     }
     expect(tab.errors).toEqual([]);
     await tab.context().close();
    }
   }
  }finally{await browser.close();}
 },120_000);
 it('clears the walkthrough from the address when a rule is selected, so a shared link opens what the reader saw',async()=>{
  const html=standalone(aiqInt()),flow=getVisual(aiqInt()).flows![0]!,rule=getVisual(aiqInt()).invariants![0]!;
  const browser=await chromium.launch({headless:true});
  try{
   const tab=await openAt(browser,html,'?view=aiq-studio-internals',1440,900);
   const query=(key:string)=>new URL(tab.url()).searchParams.get(key);
   await tab.locator('[data-flow-pick="'+flow.id+'"]').click();
   await tab.locator('[data-step-pick="'+flow.steps[0]!.id+'"]').click();
   expect([query('flow'),query('step')]).toEqual([flow.id,flow.steps[0]!.id]);
   await tab.locator('[data-inv="'+rule.id+'"]').click();
   expect([query('flow'),query('step'),query('view')]).toEqual([null,null,'aiq-studio-internals']);
   // a reload of that address opens the drawing without the walkthrough
   await tab.reload();
   expect(await tab.locator('#arch-flows .arch-step.is-active').count()).toBe(0);
   expect(tab.errors).toEqual([]);
  }finally{await browser.close();}
 },60_000);
 it('keeps the keyboard focus on the button that was pressed when the walkthrough controls are rebuilt',async()=>{
  const html=standalone(aiqInt()),flow=getVisual(aiqInt()).flows![0]!;
  const browser=await chromium.launch({headless:true});
  try{
   const tab=await openAt(browser,html,'?view=aiq-studio-internals',1440,900);
   const focused=()=>tab.evaluate(()=>{const el=document.activeElement!;return el.getAttribute('data-flow-pick')!==null?'flow:'+el.getAttribute('data-flow-pick'):el.getAttribute('data-step-pick')!==null?'step:'+el.getAttribute('data-step-pick'):el.tagName;});
   const press=async(selector:string)=>{await tab.locator(selector).focus();await tab.keyboard.press('Enter');};
   await press('[data-flow-pick="'+flow.id+'"]');
   expect(await focused()).toBe('flow:'+flow.id);
   for(const step of [flow.steps[1]!,flow.steps[1]!,flow.steps[2]!]){
    await press('[data-step-pick="'+step.id+'"]');
    expect(await focused()).toBe('step:'+step.id);
   }
   await press('[data-flow-pick=""]');
   expect(await focused()).toBe('flow:');
   expect(tab.errors).toEqual([]);
  }finally{await browser.close();}
 },60_000);
 it('draws no empty walkthrough box above a drawing that has no flows',async()=>{
  const browser=await chromium.launch({headless:true});
  try{
   for(const [width,height] of [[1440,900],[390,800]] as const){
    const plain=await openAt(browser,standalone(portal()),'',width,height),walk=await openAt(browser,standalone(aiqInt()),'?view=aiq-studio-internals',width,height);
    expect(await plain.locator('#arch-flows').evaluate(el=>[el.hasAttribute('hidden'),getComputedStyle(el).display,el.getBoundingClientRect().height])).toEqual([true,'none',0]);
    expect(await walk.locator('#arch-flows').evaluate(el=>[el.hasAttribute('hidden'),getComputedStyle(el).display!=='none'])).toEqual([false,true]);
    expect(plain.errors).toEqual([]);
   }
  }finally{await browser.close();}
 },60_000);
 it('does not say a box uses another when the line between them names no direction',async()=>{
  const doc=createVisualDocument(lines,'test:lines','1.6.0');
  const browser=await chromium.launch({headless:true});
  try{
   for(const mode of ['standalone','inline'] as const){
    const page=renderArchitectureHtml(doc,{mode});expect(page.ok).toBe(true);if(!page.ok)throw new Error();
    const tab=await open(browser,page.html,1440,900);
    const read=async(id:string)=>{
     await tab.locator('.arch-view.is-active .uxb-node[data-id="'+id+'"]').dispatchEvent('click');
     return (await tab.locator(mode==='standalone'?'#arch-inspector':'#arch-detail-text').innerText()).replace(/\s+/g,' ');
    };
    const cart=await read('cart');
    expect([mode,cart.includes('Used by: Web shop'),cart.includes('Uses:'),cart.includes('Connected: Cart – Order store')].join(' ')).toBe([mode,true,false,true].join(' '));
    await tab.keyboard.press('Escape');
    const store=await read('store');
    expect([mode,store.includes('Uses:'),store.includes('Used by:'),store.includes('Cart – Order store'),store.includes('Order store ↔ Audit log')].join(' ')).toBe([mode,false,false,true,true].join(' '));
    await tab.keyboard.press('Escape');
    const web=await read('web');
    expect([mode,web.includes('Uses: Cart'),web.includes('Connected:')].join(' ')).toBe([mode,true,false].join(' '));
    expect(tab.errors).toEqual([]);
    await tab.context().close();
   }
  }finally{await browser.close();}
 },60_000);
});
