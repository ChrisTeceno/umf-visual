// SPDX-License-Identifier: MIT OR Apache-2.0
// Follow-up to #41 and #43: each test fails on `43acb3a` without the fix named in its title.
import {describe,expect,it} from 'bun:test';
import {chromium,type Browser,type Page} from 'playwright';
import {createVisualDocument,type Visual} from '../../src/extensions/visual';
import {renderArchitectureHtml} from '../../src/presentation';

/** A page in a fresh window; `tab.errors` lists what the page threw or logged as an error. */
async function open(browser:Browser,visual:Visual,mode:'standalone'|'inline',width:number,height:number,query=''){
 const page=renderArchitectureHtml(createVisualDocument(visual,'test:followups','1.8.0'),{mode});
 expect(page.ok).toBe(true);if(!page.ok)throw new Error(JSON.stringify(page.diagnostics));
 const tab=await (await browser.newContext({viewport:{width,height}})).newPage() as Page&{errors:string[]};
 tab.errors=[];
 tab.on('pageerror',e=>tab.errors.push(String(e)));
 tab.on('console',m=>{if(m.type()==='error')tab.errors.push(m.text());});
 await tab.route('https://arch.test/**',route=>route.fulfill({contentType:'text/html',body:page.html}));
 await tab.goto('https://arch.test/page.html'+query);
 return tab;
}

/** Two boxes in a zone and one in another, with `count` rules that each name a different box or line. */
const withRules=(count:number):Visual=>({id:'shop',kind:'flow',form:'architecture',title:'Shop',question:'Where does an order go?',
 groups:[{id:'front',label:'Front',role:'zone',tier:1},{id:'back',label:'Back',role:'zone',tier:2}],
 nodes:[{id:'web',label:'Web shop',group:'front'},{id:'cart',label:'Cart',group:'front'},{id:'store',label:'Order store',group:'back'}],
 edges:[{id:'save',from:'web',to:'store',label:'saves order'},{id:'add',from:'web',to:'cart',label:'adds item'}],
 invariants:Array.from({length:count},(_,i)=>({id:'rule-'+i,label:'Rule '+(i+1),value:'Holds '+(i+1),scope:[['web','cart','store','save','add'][i%5]!]}))});

describe('rule buttons: follow-up to #43',()=>{
 it('keeps the keyboard focus on the rule button that was pressed',async()=>{
  const browser=await chromium.launch({headless:true});
  try{
   for(const count of [1,14]){
    const tab=await open(browser,withRules(count),'standalone',900,700);
    const focused=()=>tab.evaluate(()=>{const el=document.activeElement!;return el.getAttribute('data-inv')!==null?'rule:'+el.getAttribute('data-inv'):el.tagName;});
    for(const id of new Set(['rule-0','rule-'+(count-1),'rule-0'])){
     await tab.locator('[data-inv="'+id+'"]').focus();
     await tab.keyboard.press('Enter');
     expect([count,id,await focused()].join(' ')).toBe([count,id,'rule:'+id].join(' '));
     expect(await tab.locator('[data-inv="'+id+'"]').getAttribute('class')).toContain('is-active');
     // pressing it again clears the rule, and the focus is still on it
     await tab.keyboard.press('Space');
     expect([count,id,await focused()].join(' ')).toBe([count,id,'rule:'+id].join(' '));
    }
    expect(tab.errors).toEqual([]);
    await tab.context().close();
   }
  }finally{await browser.close();}
 },60_000);
 it('keeps the focus on the rule button after a mouse press, and after Escape clears the rule',async()=>{
  const browser=await chromium.launch({headless:true});
  try{
   for(const count of [1,14]){
    const tab=await open(browser,withRules(count),'standalone',900,700);
    const focused=()=>tab.evaluate(()=>document.activeElement?.getAttribute('data-inv')??document.activeElement?.tagName);
    const id='rule-'+(count-1);
    await tab.locator('[data-inv="'+id+'"]').click();
    expect([count,await focused()].join(' ')).toBe([count,id].join(' '));
    await tab.keyboard.press('Escape');
    expect([count,await focused()].join(' ')).toBe([count,id].join(' '));
    expect(await tab.locator('.arch-inv-pill.is-active').count()).toBe(0);
    expect(tab.errors).toEqual([]);
    await tab.context().close();
   }
  }finally{await browser.close();}
 },60_000);
});
