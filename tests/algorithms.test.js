const test=require("node:test"),assert=require("node:assert/strict");
const {algorithms,buildTrace}=require("../scripts/sort-algorithms.js");
const {generateArray,parseArray}=require("../scripts/helper.js");
for(const algorithm of Object.keys(algorithms))test(algorithm+" sorts ascending and preserves data",()=>{
 const arrays=[[9,2,4,1,7,2],[1,2,3,4,5],[5,4,3,2,1],[4,4,4,4,4],Array.from({length:100},(_,i)=>(i*37)%101+1)];
 for(const a of arrays){const original=a.slice(),trace=buildTrace(a,algorithm),last=trace.at(-1);assert.deepEqual(last.values,original.slice().sort((x,y)=>x-y));assert.deepEqual(a,original);assert.deepEqual(trace[0].values,original);assert.equal(last.done.length,a.length);assert.equal(last.writes>=last.swaps*2,true);for(let i=1;i<trace.length;i++){assert.ok(trace[i].comparisons>=trace[i-1].comparisons);assert.ok(trace[i].writes>=trace[i-1].writes);}}
});
test("input validation and array patterns",()=>{assert.deepEqual(parseArray("9, 2 4, 1, 7"),[9,2,4,1,7]);for(const invalid of ["1,2","1,2,3,4,0","1,2,3,4,1000","1,2,3,4,abc"])assert.throws(()=>parseArray(invalid));for(const p of ["random","sorted","reversed","nearly","few"])assert.equal(generateArray(50,p).length,50);});

test("operation motion metadata represents actual swaps and merge writes",()=>{const input=[9,2,4,1,7,2];for(const id of Object.keys(algorithms)){const trace=buildTrace(input,id);for(let i=1;i<trace.length;i++){const frame=trace[i],previous=trace[i-1],m=frame.motion;if(!m)continue;if(m.type==="swap"){assert.equal(frame.values[m.from],previous.values[m.to]);assert.equal(frame.values[m.to],previous.values[m.from]);}else{assert.equal(id,"merge");assert.equal(frame.values[m.to],m.value);assert.equal(previous.values[m.to],m.previous);}}}});
test("all five Quick Sort pivot strategies select the expected first pivot and sort correctly",()=>{
 const input=[8,4,9,1,5,2,7];
 const cases={first:0,last:6,middle:3,random:1,median:6};
 const arrays=[input,[1,2,3,4,5],[5,4,3,2,1],[9,9,9,9,9],[3,1,3,2,1,2],[2,1],Array.from({length:100},(_,i)=>(i*37)%101+1)];
 for(const [strategy,index] of Object.entries(cases)){
  const options={pivotStrategy:strategy,random:()=>.2};
  for(const a of arrays){
   const trace=buildTrace(a,"quick",options);
   assert.deepEqual(trace.at(-1).values,a.slice().sort((x,y)=>x-y));
   if(a===input){const first=trace.find(f=>f.pivot);assert.equal(first.pivot.index,index);assert.equal(first.pivot.value,input[index]);assert.equal(first.pivot.strategy,strategy);}
   for(const f of trace)if(f.pivot)assert.equal(f.values[f.pivot.index],f.pivot.value);
  }
 }
 const median=buildTrace(input,"quick",{pivotStrategy:"median"});assert.equal(median.find(f=>f.pivot).comparisons,3);
 assert.throws(()=>buildTrace(input,"quick",{pivotStrategy:"bad"}));
});
test("Heap Sort traces shrink the active heap and preserve finalized suffix",()=>{
 const a=[9,2,4,1,7,2],sorted=a.slice().sort((x,y)=>x-y),trace=buildTrace(a,"heap");
 assert.equal(trace[0].heap.size,a.length);
 assert.equal(trace.at(-1).heap.size,0);
 assert.ok(trace.some(f=>f.heap.phase==="Building max heap"));
 assert.ok(trace.some(f=>f.heap.phase==="Extracting maximum"));
 for(let i=1;i<trace.length;i++){const f=trace[i];assert.ok(f.heap.size<=trace[i-1].heap.size);for(const j of f.done)assert.equal(f.values[j],sorted[j]);}
});
