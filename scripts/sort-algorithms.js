/* Sorting logic and instrumented, reversible operation traces. */
(function(root){
"use strict";
const algorithms={
 bubble:{name:"Bubble Sort",best:"O(n)",average:"O(n²)",worst:"O(n²)",space:"O(1)",tags:["Stable","In-place","Adaptive"],description:"Repeatedly compare adjacent values, moving the largest remaining value to the end. Stop early if a pass makes no swaps.",code:["for end from n-1 down to 1:","  swapped = false","  for i from 0 to end-1:","    if A[i] > A[i+1]:","      swap(A[i], A[i+1]); swapped = true","  finalize A[end]","  if not swapped: break"]},
 selection:{name:"Selection Sort",best:"O(n²)",average:"O(n²)",worst:"O(n²)",space:"O(1)",tags:["Unstable","In-place"],description:"Find the smallest value in the unsorted suffix and move it into the next position of the sorted prefix.",code:["for i from 0 to n-1:","  min = i","  for j from i+1 to n-1:","    if A[j] < A[min]: min = j","  if min != i: swap(A[i], A[min])","  finalize A[i]"]},
 insertion:{name:"Insertion Sort",best:"O(n)",average:"O(n²)",worst:"O(n²)",space:"O(1)",tags:["Stable","In-place","Adaptive"],description:"Build a sorted prefix by moving each new value left until it reaches its correct position among the preceding values.",code:["for i from 1 to n-1:","  j = i","  while j > 0 and A[j-1] > A[j]:","    swap(A[j-1], A[j])","    j = j-1","finalize the array"]},
 merge:{name:"Merge Sort",best:"O(n log n)",average:"O(n log n)",worst:"O(n log n)",space:"O(n)",tags:["Stable","Divide & conquer","Extra storage"],description:"Split the array into smaller halves, recursively sort them, then merge the sorted halves using a temporary buffer.",code:["mergeSort(lo, hi):","  if lo >= hi: return","  mid = floor((lo+hi)/2)","  mergeSort(lo, mid); mergeSort(mid+1, hi)","  compare front values; append smaller","  append remaining values","  write merged buffer back into A","finalize the array"]},
 quick:{name:"Quick Sort",best:"O(n log n)",average:"O(n log n)",worst:"O(n²)",space:"O(log n) avg; O(n) worst",tags:["Unstable","Divide & conquer","Selectable pivot"],description:"Select a pivot in each partition, move it to the end, partition smaller values to its left and recursively sort both partitions.",code:["quickSort(lo, hi):","  if lo >= hi: return","  p = choosePivot(lo, hi, strategy)","  swap(A[p], A[hi]); pivot = A[hi]; i = lo","  for j from lo to hi-1:","    if A[j] < pivot: swap(A[i], A[j]); i++","  swap(A[i], A[hi]); finalize pivot","  quickSort(lo, i-1); quickSort(i+1, hi)"]},
 heap:{name:"Heap Sort",best:"O(n) all equal",average:"O(n log n)",worst:"O(n log n)",space:"O(1)",tags:["Unstable","In-place","Iterative max heap"],description:"Build a max heap, repeatedly move its largest value to the end of the array, shrink the active heap and sift the new root down. With distinct keys the best time is O(n log n); an all-equal array allows linear time with early stopping.",code:["for i from floor(n/2)-1 down to 0:","  siftDown(i, n)","for end from n-1 down to 1:","  swap(A[0], A[end]); finalize A[end]","  siftDown(0, end)","siftDown(root, size):","  largest = root; left = 2*root+1","  compare left and right children with largest","  if largest == root: return","  swap(A[root], A[largest]); root = largest","  repeat until heap property holds"]}
};
const pivotStrategies={first:"First element",last:"Last element",middle:"Middle element",random:"Random element",median:"Median of three"};
function buildTrace(input,id,options={}){
 if(!algorithms[id])throw new Error("Unknown algorithm");
 const a=input.slice(),n=a.length,done=new Set(),frames=[];
 const strategy=options.pivotStrategy||"last",random=options.random||Math.random;
 if(id==="quick"&&!Object.hasOwn(pivotStrategies,strategy))throw new Error("Unknown pivot strategy");
 let comparisons=0,swaps=0,writes=0,activePivot=null,heapSize=id==="heap"?n:null,heapPhase="Ready";
 function frame(kind,indices,line,message,motion=null){frames.push({values:a.slice(),done:[...done],kind,indices,line,message,comparisons,swaps,writes,motion,pivot:activePivot===null?null:{index:activePivot,value:a[activePivot],strategy},heap:heapSize===null?null:{size:heapSize,phase:heapPhase}});}
 function compare(i,j,line,message){comparisons++;frame("compare",[i,j],line,message||("Compare "+a[i]+" and "+a[j]+"."));}
 function swap(i,j,line){if(i===j)return;const x=a[i],y=a[j];[a[i],a[j]]=[a[j],a[i]];swaps++;writes+=2;frame("change",[i,j],line,"Swap "+x+" and "+y+".",{type:"swap",from:i,to:j,first:x,second:y});}
 function finish(i,line){done.add(i);frame("done",[i],line,a[i]+" is in its final position.");}
 function finishAll(line){for(let i=0;i<n;i++)done.add(i);frame("done",[],line,"Sorting complete. All "+n+" elements are in ascending order.");}
 frame("plain",[],-1,"Ready. Start sorting or step through the operations.");
 if(id==="bubble"){for(let end=n-1;end>0;end--){let changed=false;for(let i=0;i<end;i++){compare(i,i+1,3);if(a[i]>a[i+1]){swap(i,i+1,4);changed=true;}}finish(end,5);if(!changed){break;}}finishAll(6);}
 if(id==="selection"){for(let i=0;i<n;i++){let min=i;frame("pivot",[min],1,"Select "+a[min]+" as the current minimum.");for(let j=i+1;j<n;j++){compare(j,min,3);if(a[j]<a[min]){min=j;frame("pivot",[min],3,"New minimum: "+a[min]+".");}}swap(i,min,4);finish(i,5);}finishAll(5);}
 if(id==="insertion"){for(let i=1;i<n;i++){let j=i;frame("pivot",[j],1,"Insert "+a[j]+" into the sorted prefix.");while(j>0){compare(j-1,j,2);if(a[j-1]<=a[j])break;swap(j-1,j,3);j--;}}finishAll(5);}
 if(id==="merge"){function sort(lo,hi){if(lo>=hi)return;const mid=Math.floor((lo+hi)/2);frame("pivot",[lo,hi],2,"Split positions "+(lo+1)+"–"+(hi+1)+".");sort(lo,mid);sort(mid+1,hi);let i=lo,j=mid+1,buf=[];while(i<=mid&&j<=hi){compare(i,j,4);buf.push(a[i]<=a[j]?a[i++]:a[j++]);}while(i<=mid)buf.push(a[i++]);while(j<=hi)buf.push(a[j++]);for(let k=0;k<buf.length;k++){const previous=a[lo+k];a[lo+k]=buf[k];writes++;frame("change",[lo+k],6,"Write "+buf[k]+" from the merge buffer to position "+(lo+k+1)+".",{type:"write",to:lo+k,value:buf[k],previous});}}sort(0,n-1);finishAll(7);}
 if(id==="quick"){
  function choosePivot(lo,hi){
   if(strategy==="first")return lo;
   if(strategy==="middle")return Math.floor((lo+hi)/2);
   if(strategy==="random")return lo+Math.floor(random()*(hi-lo+1));
   if(strategy!=="median"||hi-lo<2)return hi;
   let x=lo,y=Math.floor((lo+hi)/2),z=hi;
   compare(x,y,2,"Median of three: compare candidates "+a[x]+" and "+a[y]+".");if(a[x]>a[y])[x,y]=[y,x];
   compare(y,z,2,"Median of three: compare candidates "+a[y]+" and "+a[z]+".");if(a[y]>a[z])[y,z]=[z,y];
   compare(x,y,2,"Median of three: compare candidates "+a[x]+" and "+a[y]+".");if(a[x]>a[y])[x,y]=[y,x];
   return y;
  }
  function sort(lo,hi){
   if(lo>hi)return;if(lo===hi){finish(lo,1);return;}
   const selected=choosePivot(lo,hi);activePivot=selected;const p=a[selected];
   frame("pivot",[selected],2,pivotStrategies[strategy]+": choose "+p+" at index "+selected+" as pivot.");
   activePivot=hi;swap(selected,hi,3);let i=lo;
   for(let j=lo;j<hi;j++){compare(j,hi,4,"Compare "+a[j]+" with pivot "+p+".");if(a[j]<p){swap(i,j,5);i++;}}
   activePivot=i;swap(i,hi,6);activePivot=null;finish(i,6);sort(lo,i-1);sort(i+1,hi);
  }
  sort(0,n-1);finishAll(7);
 }
 if(id==="heap"){
  function siftDown(root,size){
   while(root<size){
    let largest=root,left=2*root+1,right=left+1;
    frame("pivot",[root],6,"Sift down node at index "+root+" ("+a[root]+").");
    if(left<size){compare(left,largest,7,"Compare left child "+a[left]+" with "+a[largest]+".");if(a[left]>a[largest])largest=left;}
    if(right<size){compare(right,largest,7,"Compare right child "+a[right]+" with "+a[largest]+".");if(a[right]>a[largest])largest=right;}
    if(largest===root){frame("plain",[],8,"Heap property holds at index "+root+".");return;}
    swap(root,largest,9);root=largest;
   }
  }
  heapPhase="Building max heap";
  for(let i=Math.floor(n/2)-1;i>=0;i--){frame("pivot",[i],0,"Build max heap: process index "+i+".");siftDown(i,n);}
  heapPhase="Extracting maximum";
  for(let end=n-1;end>0;end--){
   frame("pivot",[0],2,"Extract maximum "+a[0]+" to index "+end+".");swap(0,end,3);heapSize=end;finish(end,3);
   siftDown(0,end);
  }
  heapSize=0;heapPhase="Complete";finishAll(4);
 }
 return frames;
}
const api={algorithms,pivotStrategies,buildTrace};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.SortLab=api;
})(typeof globalThis!=="undefined"?globalThis:this);
