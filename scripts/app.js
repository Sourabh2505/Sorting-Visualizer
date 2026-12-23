"use strict";
const {algorithms,buildTrace}=window.SortLab;
const {generateArray,parseArray}=window.SortLabHelpers;
const $=id=>document.getElementById(id);
const speedLevels=[.25,.5,.75,1,2,4,8];
let algorithm="bubble",source=generateArray(32,"random"),frames=[],cursor=0,running=false,timer=null,bars=[];
const number=v=>v.toLocaleString();
function prepare(){
 pause();cursor=0;frames=buildTrace(source,algorithm);const chart=$("chart");chart.replaceChildren();chart.classList.toggle("dense",source.length>22);bars=source.map(()=>{const bar=document.createElement("div");bar.className="bar";const label=document.createElement("span");bar.append(label);chart.append(bar);return bar;});render();updateGuide();
}
function render(){
 const f=frames[cursor],last=frames.length-1,percent=last?Math.round(100*cursor/last):100;
 const maximum=Math.max(...source,1);
 const done=new Set(f.done),active=new Set(f.indices);
 f.values.forEach((value,i)=>{const bar=bars[i];bar.style.setProperty("--height",Math.max(1.2,100*value/maximum)+"%");bar.className="bar "+(active.has(i)&&f.kind!=="done"?f.kind:done.has(i)?"done":"");bar.firstChild.textContent=value;bar.title="Position "+(i+1)+": "+value;});
 $("chart").setAttribute("aria-label","Array: "+f.values.join(", "));
 $("comparisons").textContent=number(f.comparisons);$("swaps").textContent=number(f.swaps);$("writes").textContent=number(f.writes);$("sorted-count").textContent=f.done.length+" / "+source.length;
 $("array-caption").textContent=source.length+" elements";$("progress-fill").style.width=percent+"%";$("step-text").textContent="Step "+number(cursor)+" of "+number(last);$("progress-text").textContent=percent+"%";
 $("operation").textContent=f.message;
 const state=cursor===last?"complete":running?"running":cursor===0?"ready":"paused";
 $("status").dataset.state=state;$("status-text").textContent=({complete:"Complete",running:"Sorting",ready:"Ready",paused:"Paused"})[state];
 $("play").textContent=running?"Ⅱ Pause":cursor===last?"↻ Replay":cursor===0?"▶ Start sorting":"▶ Resume";
 $("back").disabled=cursor===0||running;$("next").disabled=cursor===last||running;
 document.querySelectorAll("#code-lines li").forEach((li,i)=>li.classList.toggle("active",i===f.line));
}
function updateGuide(){
 const a=algorithms[algorithm];$("chart-title").textContent=a.name;$("guide-title").textContent=a.name;$("guide-description").textContent=a.description;
 for(const k of ["best","average","worst","space"])$(k).textContent=a[k];
 $("guide-tags").replaceChildren(...a.tags.map(t=>{const span=document.createElement("span");span.textContent=t;return span;}));
 $("code-lines").replaceChildren(...a.code.map(t=>{const li=document.createElement("li");li.textContent=t;return li;}));
 for(const btn of $("algorithms").children)btn.setAttribute("aria-pressed",String(btn.dataset.algorithm===algorithm));
}
function pause(){running=false;clearTimeout(timer);timer=null;}
function tick(){if(!running)return;const speed=speedLevels[Number($("speed").value)],batch=speed===8?12:speed===4?4:1;cursor=Math.min(frames.length-1,cursor+batch);if(cursor===frames.length-1)pause();render();if(running)timer=setTimeout(tick,Math.max(14,150/speed));}
function toggle(){if(running){pause();render();return;}if(cursor===frames.length-1)cursor=0;running=true;render();timer=setTimeout(tick,0);}
function step(delta){pause();cursor=Math.max(0,Math.min(frames.length-1,cursor+delta));render();}
function regenerate(){source=generateArray(Number($("size").value),$("preset").value);$("custom-error").textContent="";prepare();}
function applyCustom(){try{source=parseArray($("custom").value);$("size").value=source.length;$("size-value").textContent=source.length;$("custom-error").textContent="";prepare();}catch(e){$("custom-error").textContent=e.message;}}
for(const [id,a] of Object.entries(algorithms)){const b=document.createElement("button");b.className="algorithm-btn";b.type="button";b.dataset.algorithm=id;const name=document.createElement("strong");name.textContent=a.name;const avg=document.createElement("small");avg.textContent="Avg. "+a.average;b.append(name,avg);b.addEventListener("click",()=>{algorithm=id;prepare();});$("algorithms").append(b);}
$("play").addEventListener("click",toggle);$("back").addEventListener("click",()=>step(-1));$("next").addEventListener("click",()=>step(1));$("reset").addEventListener("click",()=>{pause();cursor=0;render();});$("generate").addEventListener("click",regenerate);$("preset").addEventListener("change",regenerate);
$("size").addEventListener("input",()=>{$("size-value").textContent=$("size").value;});$("size").addEventListener("change",regenerate);
$("speed").addEventListener("input",()=>{$("speed-value").textContent=speedLevels[Number($("speed").value)]+"×";});
$("apply").addEventListener("click",applyCustom);$("custom").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();applyCustom();}});
document.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,select,button,a,textarea,[contenteditable]"))return;if(e.code==="Space"){e.preventDefault();toggle();}else if(e.key==="ArrowLeft"){e.preventDefault();step(-1);}else if(e.key==="ArrowRight"){e.preventDefault();step(1);}else if(e.key.toLowerCase()==="r"){pause();cursor=0;render();}});
function setTheme(theme){document.documentElement.dataset.theme=theme;$("theme").textContent=theme==="dark"?"☀":"☾";$("theme").setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" theme");try{localStorage.setItem("sortlab-theme",theme);}catch{}}
$("theme").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));try{const saved=localStorage.getItem("sortlab-theme");if(saved==="light"||saved==="dark")setTheme(saved);}catch{}
prepare();
