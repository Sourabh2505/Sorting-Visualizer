"use strict";
const {algorithms,pivotStrategies,buildTrace}=window.SortLab;
const {generateArray,parseArray}=window.SortLabHelpers;
const $=id=>document.getElementById(id);
const speedLevels=[.25,.5,.75,1,2,4,8];
let algorithm="bubble",pivotStrategy="last",source=generateArray(32,"random"),frames=[],cursor=0,running=false,timer=null,bars=[],customMode=false,numberTiles=[],previousCursor=null,tileAnimations=[];
const number=v=>v.toLocaleString();
function prepare(){
 pause();cancelTileAnimations();previousCursor=null;cursor=0;frames=buildTrace(source,algorithm,{pivotStrategy});const chart=$("chart");chart.replaceChildren();chart.classList.toggle("dense",source.length>22);bars=source.map(()=>{const bar=document.createElement("div");bar.className="bar";const label=document.createElement("span");bar.append(label);chart.append(bar);return bar;});prepareNumberTiles();updateGuide();render();
}
function render(){
 const f=frames[cursor],last=frames.length-1,percent=last?Math.round(100*cursor/last):100;
 const maximum=Math.max(...source,1);
 const done=new Set(f.done),active=new Set(f.indices);
 f.values.forEach((value,i)=>{const bar=bars[i];bar.style.setProperty("--height",Math.max(1.2,100*value/maximum)+"%");bar.className="bar "+frameClass(f,i,active,done);bar.firstChild.textContent=value;bar.title="Position "+(i+1)+": "+value;});
 $("chart").setAttribute("aria-label","Array: "+f.values.join(", "));
 renderNumberTiles(f);renderAlgorithmContext(f,active,done);
 $("comparisons").textContent=number(f.comparisons);$("swaps").textContent=number(f.swaps);$("writes").textContent=number(f.writes);$("sorted-count").textContent=f.done.length+" / "+source.length;
 $("array-caption").textContent=source.length+" elements";$("progress-fill").style.width=percent+"%";$("step-text").textContent="Step "+number(cursor)+" of "+number(last);$("progress-text").textContent=percent+"%";
 $("operation").textContent=f.message;
 const state=cursor===last?"complete":running?"running":cursor===0?"ready":"paused";
 $("status").dataset.state=state;$("status-text").textContent=({complete:"Complete",running:"Sorting",ready:"Ready",paused:"Paused"})[state];
 $("play").textContent=running?"Ⅱ Pause":cursor===last?"↻ Replay":cursor===0?"▶ Start sorting":"▶ Resume";
 $("back").disabled=cursor===0||running;$("next").disabled=cursor===last||running;
 document.querySelectorAll("#code-lines li").forEach((li,i)=>li.classList.toggle("active",i===f.line));
}
function frameClass(f,i,active,done){
 if(done.has(i))return "done";
 if(active.has(i)&&f.kind==="change")return "change";
 if(f.pivot?.index===i)return "pivot";
 return active.has(i)&&f.kind!=="done"?f.kind:"";
}
const pivotHints={
 last:"Use the last element of every partition. Can be inefficient on sorted input.",
 first:"Use the first element of every partition. Can be inefficient on sorted input.",
 middle:"Use the middle index of every partition.",
 random:"Choose a random index in each partition. Replay keeps the same recorded choices.",
 median:"Use the median value among the first, middle and last elements; candidate comparisons count toward the total."
};
function renderAlgorithmContext(f,active,done){
 const context=$("algorithm-context"),tree=$("heap-tree");
 context.hidden=algorithm!=="quick"&&algorithm!=="heap";tree.hidden=algorithm!=="heap";
 if(algorithm==="quick"){
  $("context-label").textContent="Pivot strategy";
  $("context-value").textContent=pivotStrategies[pivotStrategy];
  $("context-detail").textContent=f.pivot?"Pivot "+f.pivot.value+" · index "+f.pivot.index:"Awaiting next partition";
  if(cursor===frames.length-1)$("context-detail").textContent="All partitions finalized";
 }else if(algorithm==="heap"){
  $("context-label").textContent="Heap phase";$("context-value").textContent=f.heap.phase;
  $("context-detail").textContent="Active heap: "+f.heap.size+" · Sorted: "+f.done.length;
  const limit=Math.min(31,f.heap.size),levels=$("heap-levels");
  $("heap-tree-count").textContent=limit<f.heap.size?"First "+limit+" of "+f.heap.size+" nodes":f.heap.size+" nodes";
  if(!limit){const text=document.createElement("p");text.textContent="Heap exhausted — all elements are sorted.";levels.replaceChildren(text);return;}
  const rows=[];
  for(let start=0,width=1;start<limit;start+=width,width*=2){
   const row=document.createElement("div");row.className="heap-row";row.style.setProperty("--columns",width);
   for(let k=0;k<width;k++){
    const i=start+k,node=document.createElement("div");
    if(i>=limit){node.className="heap-node empty";row.append(node);continue;}
    node.className="heap-node "+frameClass(f,i,active,done);node.title="Index "+i+": "+f.values[i]+(i?" · Parent index "+Math.floor((i-1)/2):" · Root");
    const value=document.createElement("span");value.textContent=f.values[i];const idx=document.createElement("small");idx.textContent="#"+i;node.append(value,idx);row.append(node);
   }
   rows.push(row);
  }
  levels.replaceChildren(...rows);
 }
}
function cancelTileAnimations(){
 for(const animation of tileAnimations)animation.cancel();
 tileAnimations=[];
}
function prepareNumberTiles(){
 const panel=$("number-panel"),grid=$("number-grid");
 panel.hidden=!customMode;$("number-buffer").hidden=true;
 $("input-mode").textContent=customMode?"Custom array active":"Generated array active";
 grid.replaceChildren();numberTiles=[];
 if(!customMode)return;
 numberTiles=source.map((value,i)=>{
  const slot=document.createElement("div");slot.className="number-slot";slot.setAttribute("role","listitem");
  const index=document.createElement("span");index.className="number-index";index.textContent=i;
  const tile=document.createElement("div");tile.className="number-tile";tile.textContent=value;
  slot.append(index,tile);grid.append(slot);return tile;
 });
 $("number-source").textContent="Custom · "+source.length+" values";
}
function animateTile(tile,fromRect,arc,duration){
 if(typeof tile.animate!=="function"||typeof tile.getBoundingClientRect!=="function"||!fromRect)return;
 const to=tile.getBoundingClientRect(),dx=fromRect.left-to.left,dy=fromRect.top-to.top;
 if(Math.abs(dx)+Math.abs(dy)<1)return;
 const animation=tile.animate([
  {transform:"translate("+dx+"px,"+dy+"px)",zIndex:3},
  {transform:"translate("+(dx*.5)+"px,"+(dy*.5+arc)+"px)",zIndex:3},
  {transform:"translate(0,0)",zIndex:3}
 ],{duration,easing:"cubic-bezier(.2,.7,.3,1)"});
 tileAnimations.push(animation);
}
function renderNumberTiles(f){
 if(!customMode){previousCursor=cursor;return;}
 const moved=previousCursor!==null&&previousCursor!==cursor;
 const forward=moved&&cursor===previousCursor+1,backward=moved&&cursor===previousCursor-1;
 const motion=forward?f.motion:backward?frames[previousCursor].motion:null;
 if(moved)cancelTileAnimations();
 const rects=motion&&motion.type==="swap"&&typeof numberTiles[0]?.getBoundingClientRect==="function"?numberTiles.map(t=>t.getBoundingClientRect()):null;
 const done=new Set(f.done),active=new Set(f.indices);
 const swapped=motion?.type==="swap"&&moved?new Set([motion.from,motion.to]):null;
 const writeTarget=motion?.type==="write"&&moved?motion.to:-1;
 numberTiles.forEach((tile,i)=>{
  tile.textContent=f.values[i];tile.className="number-tile "+(swapped?.has(i)||i===writeTarget?"change":frameClass(f,i,active,done));
  tile.setAttribute("aria-label","Index "+i+": "+f.values[i]);
 });
 $("number-grid").setAttribute("aria-label","Current array: "+f.values.join(", "));
 $("number-buffer").hidden=!(f.motion?.type==="write"&&algorithm==="merge");
 if(!$("number-buffer").hidden){$("buffer-value").textContent=f.motion.value;$("buffer-target").textContent="→ index "+f.motion.to;}
 $("number-action").textContent=cursor===0?"Original input order":backward&&motion?.type==="swap"?"Undo swap at indices "+motion.from+" and "+motion.to:backward&&motion?.type==="write"?"Undo write at index "+motion.to+"; restore "+motion.previous:f.message;
 const reduced=typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(moved&&!reduced){
  const speed=speedLevels[Number($("speed").value)],duration=running?Math.min(400,Math.max(25,260/speed)*.85):320;
  if(swapped&&rects){animateTile(numberTiles[motion.from],rects[motion.to],-14,duration);animateTile(numberTiles[motion.to],rects[motion.from],14,duration);}
  else if(forward&&motion?.type==="write"&&typeof $("buffer-value").getBoundingClientRect==="function"){animateTile(numberTiles[motion.to],$("buffer-value").getBoundingClientRect(),-7,duration);}
 }
 previousCursor=cursor;
}
function updateGuide(){
 const a=algorithms[algorithm];$("pivot-settings").hidden=algorithm!=="quick";$("pivot-strategy").value=pivotStrategy;$("pivot-hint").textContent=pivotHints[pivotStrategy];$("chart-title").textContent=a.name;$("guide-title").textContent=a.name;$("guide-description").textContent=a.description;
 for(const k of ["best","average","worst","space"])$(k).textContent=a[k];
 $("guide-tags").replaceChildren(...a.tags.map(t=>{const span=document.createElement("span");span.textContent=t;return span;}));
 $("code-lines").replaceChildren(...a.code.map(t=>{const li=document.createElement("li");li.textContent=t;return li;}));
 for(const btn of $("algorithms").children)btn.setAttribute("aria-pressed",String(btn.dataset.algorithm===algorithm));
}
function pause(){running=false;clearTimeout(timer);timer=null;}
function tick(){if(!running)return;const speed=speedLevels[Number($("speed").value)],batch=customMode?1:speed===8?12:speed===4?4:1;cursor=Math.min(frames.length-1,cursor+batch);if(cursor===frames.length-1)pause();render();if(running)timer=setTimeout(tick,customMode?Math.max(25,260/speed):Math.max(14,150/speed));}
function toggle(){if(running){pause();render();return;}if(cursor===frames.length-1)cursor=0;running=true;render();timer=setTimeout(tick,0);}
function step(delta){pause();cursor=Math.max(0,Math.min(frames.length-1,cursor+delta));render();}
function regenerate(){customMode=false;$("custom").value="";source=generateArray(Number($("size").value),$("preset").value);$("custom-error").textContent="";prepare();}
function applyCustom(){if(!$("custom").value.trim()){if(customMode)regenerate();else $("custom-error").textContent="";return;}try{source=parseArray($("custom").value);customMode=true;$("size").value=source.length;$("size-value").textContent=source.length;$("custom-error").textContent="";prepare();}catch(e){$("custom-error").textContent=e.message;}}
for(const [id,a] of Object.entries(algorithms)){const b=document.createElement("button");b.className="algorithm-btn";b.type="button";b.dataset.algorithm=id;const name=document.createElement("strong");name.textContent=a.name;const avg=document.createElement("small");avg.textContent="Avg. "+a.average;b.append(name,avg);b.addEventListener("click",()=>{algorithm=id;prepare();});$("algorithms").append(b);}
$("pivot-strategy").addEventListener("change",()=>{const value=$("pivot-strategy").value;if(!Object.hasOwn(pivotStrategies,value))return;pivotStrategy=value;if(algorithm==="quick")prepare();});
$("play").addEventListener("click",toggle);$("back").addEventListener("click",()=>step(-1));$("next").addEventListener("click",()=>step(1));$("reset").addEventListener("click",()=>{pause();cursor=0;render();});$("generate").addEventListener("click",regenerate);$("preset").addEventListener("change",regenerate);
$("size").addEventListener("input",()=>{$("size-value").textContent=$("size").value;});$("size").addEventListener("change",regenerate);
$("speed").addEventListener("input",()=>{$("speed-value").textContent=speedLevels[Number($("speed").value)]+"×";});
$("apply").addEventListener("click",applyCustom);$("custom").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();applyCustom();}});
document.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,select,button,a,textarea,[contenteditable]"))return;if(e.code==="Space"){e.preventDefault();toggle();}else if(e.key==="ArrowLeft"){e.preventDefault();step(-1);}else if(e.key==="ArrowRight"){e.preventDefault();step(1);}else if(e.key.toLowerCase()==="r"){pause();cursor=0;render();}});
function setTheme(theme){document.documentElement.dataset.theme=theme;$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" theme");try{localStorage.setItem("sortlab-theme",theme);}catch{}}
$("theme").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));try{const saved=localStorage.getItem("sortlab-theme");if(saved==="light"||saved==="dark")setTheme(saved);}catch{}
prepare();
