/* Input generation and parsing, shared by the UI and tests. */
(function(root){
"use strict";
function generateArray(size,pattern){const a=Array.from({length:size},()=>Math.floor(Math.random()*95)+5);if(pattern==="few")return a.map(v=>[15,35,55,75,95][v%5]);if(pattern==="random")return a;a.sort((x,y)=>x-y);if(pattern==="reversed")a.reverse();if(pattern==="nearly"){for(let i=0;i<Math.max(1,Math.floor(size/12));i++){const j=Math.floor(Math.random()*(size-1));[a[j],a[j+1]]=[a[j+1],a[j]];}}return a;}
function parseArray(value){const parts=value.trim().split(/[\s,]+/);if(parts.length<5||parts.length>100||parts.some(x=>!/^\d+$/.test(x)||Number(x)<1||Number(x)>999))throw new Error("Enter 5–100 whole numbers between 1 and 999.");return parts.map(Number);}
const api={generateArray,parseArray};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SortLabHelpers=api;
})(typeof globalThis!=="undefined"?globalThis:this);
