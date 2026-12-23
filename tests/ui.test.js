const test=require('node:test'),fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
class El{
 constructor(){this.children=[];this.dataset={};this.attrs={};this.textContent='';this.value='';this.listeners={};this.classList={toggle:()=>{}};this.style={setProperty:()=>{}};}
 append(...xs){for(const x of xs)x.parent=this;this.children.push(...xs)} replaceChildren(...xs){this.children=[];this.append(...xs)} get firstChild(){return this.children[0]}
 getBoundingClientRect(){const i=this.parent?.parent?.children.indexOf(this.parent)??0;return {left:Math.max(0,i)*48,top:0};} animate(keyframes){this.lastAnimation=keyframes;return {cancel(){}};} setAttribute(k,v){this.attrs[k]=v} addEventListener(k,fn){this.listeners[k]=fn} click(){this.listeners.click?.({})}
}
test('UI state transitions in a simulated DOM',()=>{
 const ids=[...read('index.html').matchAll(/id="([^"]+)"/g)].map(x=>x[1]);const el=Object.fromEntries(ids.map(x=>[x,new El()]));
 el.size.value='32';el.speed.value='3';el.preset.value='random';
 const root=new El();root.dataset.theme='dark';
 const document={getElementById:i=>el[i],createElement:()=>new El(),querySelectorAll:()=>el['code-lines'].children,documentElement:root,addEventListener:()=>{}};
 let timers=[];const context=vm.createContext({document,window:{SortLab:require('../scripts/sort-algorithms.js'),SortLabHelpers:require('../scripts/helper.js')},setTimeout:f=>(timers.push(f),timers.length),clearTimeout:()=>{timers=[]},localStorage:{getItem:()=>null,setItem:()=>{}}});
 vm.runInContext(read('scripts/app.js'),context);
 assert.equal(el.chart.children.length,32);assert.equal(el["number-panel"].hidden,true);assert.equal(el["pivot-settings"].hidden,true);assert.equal(el["heap-tree"].hidden,true);
 el.custom.value='9,2,4,1,7';el.apply.click();assert.equal(el.chart.children.length,5);el.next.click();assert.match(el['step-text'].textContent,/Step 1 of/);
 assert.equal(el["number-panel"].hidden,false);
 const values=()=>el["number-grid"].children.map(slot=>slot.children[1].textContent);
 assert.deepEqual(values(),[9,2,4,1,7]);el.next.click();
 assert.deepEqual(values(),[2,9,4,1,7]);assert.match(el["number-grid"].children[0].children[1].lastAnimation[0].transform,/48px/);
 el.back.click();assert.deepEqual(values(),[9,2,4,1,7]);assert.match(el["number-action"].textContent,/Undo swap/);el.back.click();assert.match(el['step-text'].textContent,/Step 0 of/);
 el.play.click();assert.equal(el['status-text'].textContent,'Sorting');timers.shift()();el.play.click();assert.equal(el['status-text'].textContent,'Paused');assert.equal(timers.length,0);el.reset.click();
 for(const id of ['bubble','selection','insertion','merge','quick','heap']){el.algorithms.children.find(b=>b.dataset.algorithm===id).click();el.play.click();let guard=0;while(timers.length&&guard++<5000)timers.shift()();assert.equal(el['status-text'].textContent,'Complete');assert.equal(el.chart.attrs['aria-label'],'Array: 1, 2, 4, 7, 9');assert.equal(el['sorted-count'].textContent,'5 / 5');}
 assert.equal(el["heap-tree"].hidden,false);assert.match(el["context-detail"].textContent,/Active heap: 0/);
 el.algorithms.children.find(b=>b.dataset.algorithm==="quick").click();assert.equal(el["pivot-settings"].hidden,false);assert.equal(el["heap-tree"].hidden,true);
 el["pivot-strategy"].value="first";el["pivot-strategy"].listeners.change();assert.deepEqual(values(),[9,2,4,1,7]);el.next.click();assert.match(el["context-detail"].textContent,/Pivot 9/);assert.match(el.chart.children[0].className,/pivot/);
 el.next.click();assert.match(el["context-detail"].textContent,/index 4/);
 el.back.click();assert.match(el["context-detail"].textContent,/index 0/);
 el.reset.click();assert.equal(el.chart.attrs['aria-label'],'Array: 9, 2, 4, 1, 7');assert.deepEqual(values(),[9,2,4,1,7]);
 el.custom.value='7,7,1,1,9';el.apply.click();assert.deepEqual(values(),[7,7,1,1,9]);
 el.generate.click();assert.equal(el["number-panel"].hidden,true);assert.equal(el["number-grid"].children.length,0);assert.equal(el.custom.value,"");
 el.custom.value='9,2,4,1,7';el.apply.click();el.custom.value='bad';el.apply.click();assert.match(el['custom-error'].textContent,/Enter/);el.theme.click();assert.equal(root.dataset.theme,'light');
});
