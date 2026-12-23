const test=require("node:test"),assert=require("node:assert/strict");
const {algorithms,buildTrace}=require("../scripts/sort-algorithms.js");
const {generateArray,parseArray}=require("../scripts/helper.js");
for(const algorithm of Object.keys(algorithms))test(algorithm+" sorts ascending and preserves data",()=>{
 const arrays=[[9,2,4,1,7,2],[1,2,3,4,5],[5,4,3,2,1],[4,4,4,4,4],Array.from({length:100},(_,i)=>(i*37)%101+1)];
 for(const a of arrays){const original=a.slice(),trace=buildTrace(a,algorithm),last=trace.at(-1);assert.deepEqual(last.values,original.slice().sort((x,y)=>x-y));assert.deepEqual(a,original);assert.deepEqual(trace[0].values,original);assert.equal(last.done.length,a.length);assert.equal(last.writes>=last.swaps*2,true);for(let i=1;i<trace.length;i++){assert.ok(trace[i].comparisons>=trace[i-1].comparisons);assert.ok(trace[i].writes>=trace[i-1].writes);}}
});
test("input validation and array patterns",()=>{assert.deepEqual(parseArray("9, 2 4, 1, 7"),[9,2,4,1,7]);for(const invalid of ["1,2","1,2,3,4,0","1,2,3,4,1000","1,2,3,4,abc"])assert.throws(()=>parseArray(invalid));for(const p of ["random","sorted","reversed","nearly","few"])assert.equal(generateArray(50,p).length,50);});

test("operation motion metadata represents actual swaps and merge writes",()=>{const input=[9,2,4,1,7,2];for(const id of Object.keys(algorithms)){const trace=buildTrace(input,id);for(let i=1;i<trace.length;i++){const frame=trace[i],previous=trace[i-1],m=frame.motion;if(!m)continue;if(m.type==="swap"){assert.equal(frame.values[m.from],previous.values[m.to]);assert.equal(frame.values[m.to],previous.values[m.from]);}else{assert.equal(id,"merge");assert.equal(frame.values[m.to],m.value);assert.equal(previous.values[m.to],m.previous);}}}});
