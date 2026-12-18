// SPDX-License-Identifier: MIT OR Apache-2.0
// Follow-up to the owner review of #40: each test fails on `ed8d9fe` without the fix named in its title.
import {describe,expect,it} from 'bun:test';
import {readFileSync} from 'node:fs';
import {chromium,type Browser,type Page} from 'playwright';
import type {Document} from '@umf/core';
import {getVisual} from '../../src/extensions/visual';
import {renderArchitectureHtml} from '../../src/presentation';

const aiqEco=()=>JSON.parse(readFileSync('fixtures/visual/architecture/aiq-studio-ecosystem.json','utf8')) as Document;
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
});
