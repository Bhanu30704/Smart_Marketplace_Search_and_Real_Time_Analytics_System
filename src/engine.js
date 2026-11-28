/* Algorithm implementations and experimental instrumentation. */
(function(root){
'use strict';
const now=()=>typeof performance!=='undefined'?performance.now():Date.now();
const med=a=>{const sorted=[...a].sort((x,y)=>x-y);return sorted.length?sorted[Math.floor(sorted.length/2)]:0;};
const sortedIds=xs=>[...xs].sort();
function queryMatches(p,q){return (!q.category||q.category==='All'||p.category===q.category)&&(!q.inStock||p.stock>0)&&(q.maxPrice==null||p.price<=q.maxPrice)&&(!q.text||`${p.title} ${p.description}`.toLowerCase().includes(q.text.toLowerCase()));}
function scan(products,query={category:'Laptops',maxPrice:60000,inStock:true},blockSize=8){
  const matches=[];const trace=[];let predicates=0;
  for(let i=0;i<products.length;i++){
    const p=products[i];let reason='match';predicates++;
    if(query.category&&query.category!=='All'&&p.category!==query.category)reason='category';
    else{predicates++;if(query.maxPrice!=null&&p.price>query.maxPrice)reason='price';
      else{predicates++;if(query.inStock&&p.stock<=0)reason='stock';
        else if(query.text){predicates++;if(!(`${p.title} ${p.description}`.toLowerCase().includes(query.text.toLowerCase())))reason='text';}
      }
    }
    if(reason==='match')matches.push(p);
    if(i<24)trace.push({id:p.id,category:p.category,price:p.price,stock:p.stock,result:reason});
  }
  const n=products.length;
  return {matches,ids:matches.map(p=>p.id),visited:n,predicateChecks:predicates,blockReads:Math.ceil(n/blockSize),trace};
}
function oracle(products,q){return products.filter(p=>queryMatches(p,q)).map(p=>p.id);}
function costModels(n,blockSize=8,workers=4){const w=Math.max(1,workers);return {ramOperations:n,externalBlockReads:Math.ceil(n/blockSize),pramWork:n,idealSpan:Math.ceil(n/w)+Math.ceil(Math.log2(w)),cacheObliviousNote:'Sequential traversal has good locality without cache-specific tuning; modelled block transfers still depend on B.'};}
function createPriceIndex(products){
  const buckets=new Map();
  for(const p of products){if(!buckets.has(p.category))buckets.set(p.category,[]);buckets.get(p.category).push(p);}
  for(const list of buckets.values())list.sort((a,b)=>a.price-b.price||a.id.localeCompare(b.id));
  return {buckets,size:products.length};
}
function upperBound(items,max){let lo=0,hi=items.length;while(lo<hi){const mid=(lo+hi)>>1;if(items[mid].price<=max)lo=mid+1;else hi=mid;}return lo;}
function indexQuery(index,q){
  const categories=!q.category||q.category==='All'?[...index.buckets.keys()]:[q.category];
  const results=[];let examined=0;
  for(const cat of categories){const rows=index.buckets.get(cat)||[];const end=q.maxPrice==null?rows.length:upperBound(rows,q.maxPrice);for(let i=0;i<end;i++){const p=rows[i];examined++;if((!q.inStock||p.stock>0)&&(!q.text||`${p.title} ${p.description}`.toLowerCase().includes(q.text.toLowerCase())))results.push(p);}}
  return {matches:results,ids:results.map(p=>p.id),examined};
}
function timed(fn,trials=5){
  // Calibrate short tasks so each observed wall-time covers many repetitions.
  // Report time PER invocation, never the whole calibration batch.
  let repetitions=1,result,elapsed=0;
  fn();
  while(true){const start=now();for(let j=0;j<repetitions;j++)result=fn();elapsed=now()-start;if(elapsed>=2.5||repetitions>=4096)break;repetitions*=2;}
  const values=[];
  for(let i=0;i<trials;i++){const start=now();for(let j=0;j<repetitions;j++)result=fn();values.push((now()-start)/repetitions);}
  return {medianMs:med(values),samplesMs:values,result,batchRepetitions:repetitions};
}
function layoutExperiment(size=12000,repeats=14){
  const count=Math.max(100,Math.floor(size)),rnd=seedRandom(1402);
  const prices=new Float64Array(count),stocks=new Uint8Array(count),cats=new Uint8Array(count),indices=new Uint32Array(count);
  for(let i=0;i<count;i++){prices[i]=Math.floor(rnd()*100000);stocks[i]=rnd()>.2?1:0;cats[i]=rnd()>.5?1:0;indices[i]=i;}
  for(let i=count-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=indices[i];indices[i]=indices[j];indices[j]=t;}
  function seq(){let countHit=0;for(let r=0;r<repeats;r++)for(let i=0;i<count;i++)if(cats[i]&&stocks[i]&&prices[i]<60000)countHit++;return countHit;}
  function indirect(){let countHit=0;for(let r=0;r<repeats;r++)for(let i=0;i<count;i++){const j=indices[i];if(cats[j]&&stocks[j]&&prices[j]<60000)countHit++;}return countHit;}
  function branchLight(){let hits=0;for(let r=0;r<repeats;r++)for(let i=0;i<count;i++)hits+=Number(cats[i]!==0)*Number(stocks[i]!==0)*Number(prices[i]<60000);return hits;}
  seq();indirect();branchLight();
  const sequential=timed(seq,7),scattered=timed(indirect,7),lighter=timed(branchLight,7);
  return {count,repeats,visits:count*repeats,sequentialMs:sequential.medianMs,scatteredMs:scattered.medianMs,branchLightMs:lighter.medianMs,hits:sequential.result,consistent:sequential.result===scattered.result&&sequential.result===lighter.result,rawSamples:{sequential:sequential.samplesMs,scattered:scattered.samplesMs,branchLight:lighter.samplesMs},note:'Browser timings are observations, not CPU cache-miss, branch-mispredict or SIMD hardware counters.'};
}
function seedRandom(seed){let s=seed>>>0;return function(){s=(1664525*s+1013904223)>>>0;return s/4294967296;};}
function gpuNumaTrace(records=100000,recordBytes=64,bandwidthGBps=12,localNs=90,remoteNs=180,kernelMs=0.12){const bytes=records*recordBytes;return {bytes,transferMs:bytes/(bandwidthGBps*1e9)*1000,kernelMs,totalGpuMs:bytes/(bandwidthGBps*1e9)*1000+kernelMs,localMs:records*localNs/1e6,remoteMs:records*remoteNs/1e6,mode:'illustrative assumptions; not hardware measurements'};}
function growBuffer(count=18,source=[]){let size=0,capacity=1,copies=0;let previousPotential=0;const rows=[];const events=[];
  for(let i=0;i<count;i++){let copied=0,oldCap=capacity;if(size===capacity){copied=size;copies+=size;capacity*=2;}events[size]=source[i]||{id:`E${i+1}`,timestamp:new Date(Date.UTC(2026,10,20,6,0,i)).toISOString(),type:"view",user_id:`U${i+1}`,product_id:`P${String(i+1).padStart(5,"0")}`,query:""};size++;const actual=1+copied;const phi=2*size-capacity;rows.push({append:i+1,before:oldCap,capacity,size,copied,actual,cumulativeCopies:copies,amortized:actual+phi-previousPotential,potential:phi,accountBalance:3*size-(size+copies)});previousPotential=phi;}
  return {rows,totalCopies:copies,totalWork:count+copies,totalAppends:count,amortizedUpper:Math.max(0,...rows.map(r=>r.amortized)),copyBound:Math.max(0,2*count-1),creditsNonnegative:rows.every(r=>r.accountBalance>=0),actualArray:events};
}
function fingerprint(text,bits=8,seed=5206){let h=(2166136261^(seed>>>0))>>>0;for(let i=0;i<text.length;i++){h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;}const mask=bits===32?0xFFFFFFFF:(2**bits-1);return (h&mask)>>>0;}
function duplicateAnalysis(products,bits=8,seed=5206){const buckets=new Map();let compared=0,candidates=0,collisions=0;const duplicates=[],falseCandidates=[];
  for(const p of products){const hash=fingerprint(p.description,bits,seed),prior=buckets.get(hash)||[];for(const older of prior){candidates++;compared++;if(p.description===older.description){if(duplicates.length<25)duplicates.push({left:older.id,right:p.id,hash});}else{collisions++;if(falseCandidates.length<8)falseCandidates.push({left:older.id,right:p.id,hash});}}prior.push(p);buckets.set(hash,prior);}
  return {bits,seed,rows:products.length,hashBuckets:buckets.size,naiveComparisons:products.length*(products.length-1)/2,candidateChecks:compared,collisionChecks:collisions,duplicates,falseCandidates,expectedPairCollisionProbability:1/(2**bits),note:'Expected collision probability assumes approximately uniform independent hash outputs; exact text comparison remains authoritative.'};
}
function forcedCollision(bits=3,seed=5206){const seen=new Map();for(let i=0;i<10000;i++){const text=`demo listing number ${i}`;const fp=fingerprint(text,bits,seed);if(seen.has(fp)&&seen.get(fp)!==text)return {a:seen.get(fp),b:text,hash:fp,notEqual:seen.get(fp)!==text};seen.set(fp,text);}return null;}
function importProduct(catalogue,raw,bits=8){
  const product={id:String(raw.id||'').trim(),title:String(raw.title||'').trim(),description:String(raw.description||'').trim(),category:String(raw.category||'').trim(),price:Number(raw.price),stock:Number(raw.stock),version:Number(raw.version||1)};
  const errs=[];
  if(!/^P\d{5,}$/.test(product.id))errs.push('Product ID must be P followed by at least five digits.');
  if(catalogue.some(p=>p.id===product.id))errs.push('Product ID already exists.');
  if(!product.title||!product.description)errs.push('Title and description are required.');
  if(!product.category)errs.push('Category is required.');
  if(!Number.isFinite(product.price)||product.price<0)errs.push('Price must be non-negative.');
  if(!Number.isSafeInteger(product.stock)||product.stock<0)errs.push('Stock must be a non-negative integer.');
  if(errs.length)return {ok:false,errors:errs};
  const hash=fingerprint(product.description,bits);const candidates=catalogue.filter(p=>fingerprint(p.description,bits)===hash);const confirmed=candidates.filter(p=>p.description===product.description);
  return {ok:true,product,candidates:candidates.map(p=>p.id),confirmed:confirmed.map(p=>p.id),hash};
}
function makeTextCache(products){return products.map(p=>({...p,textCache:`${p.title} ${p.description}`.toLowerCase()}));}
function textSearchSlow(products,query){const needle=query.toLowerCase();let found=0;for(const p of products)if((p.title+' '+p.description).toLowerCase().includes(needle))found++;return found;}
function textSearchFast(cached,query){const needle=query.toLowerCase();let found=0;for(const p of cached)if(p.textCache.includes(needle))found++;return found;}
function benchmarkProfile(products,queries=64,trials=7){const words=['laptop','wireless','usb','with','ssd','display','camera','battery'];const set=Array.from({length:queries},(_,i)=>words[i%words.length]);
  const validate=timed(()=>products.reduce((sum,p)=>sum+(p.id&&p.title&&p.price>=0?1:0),0),trials);
  const lower=timed(()=>products.reduce((sum,p)=>sum+p.description.toLowerCase().length,0),trials);
  const cachedBuild=timed(()=>makeTextCache(products),trials);const cache=cachedBuild.result;
  const slow=timed(()=>set.reduce((sum,q)=>sum+textSearchSlow(products,q),0),trials);
  const fast=timed(()=>set.reduce((sum,q)=>sum+textSearchFast(cache,q),0),trials);
  const denominator=validate.medianMs+lower.medianMs+slow.medianMs;
  return {size:products.length,queries,trials,baselineStages:[{name:'Record validation',ms:validate.medianMs,share:denominator?validate.medianMs/denominator:0},{name:'Description normalization',ms:lower.medianMs,share:denominator?lower.medianMs/denominator:0},{name:'Repeated query scan',ms:slow.medianMs,share:denominator?slow.medianMs/denominator:0}],beforeMs:slow.medianMs,afterMs:fast.medianMs,preprocessMs:cachedBuild.medianMs,expectedCount:slow.result,observedCount:fast.result,correct:slow.result===fast.result,improvementRatio:fast.medianMs?slow.medianMs/fast.medianMs:null,rawSamples:{before:slow.samplesMs,after:fast.samplesMs},change:'Precompute normalized description text once; keep exact substring semantics unchanged.'};
}
function milestone(sizes=[20,250,1000,5000,20000],batches=[1,32,256],generator){
  const rows=[];const params={category:'Laptops',maxPrice:60000,inStock:true};
  for(const n of sizes){const data=generator(n);const build=timed(()=>createPriceIndex(data),3);const idx=build.result;
    for(const batch of batches){const qset=Array.from({length:batch},(_,i)=>({...params,maxPrice:48000+(i%12)*1500}));
      const scanRun=()=>{let checks=0,checksum=0;for(const q of qset){const v=scan(data,q);checks+=v.visited;checksum+=v.ids.length;}return {checks,checksum};};
      const indexRun=()=>{let checks=0,checksum=0;for(const q of qset){const v=indexQuery(idx,q);checks+=v.examined;checksum+=v.ids.length;}return {checks,checksum};};
      scanRun();indexRun();const s=timed(scanRun,5),ix=timed(indexRun,5);
      const exact=qset.every(q=>{const a=sortedIds(scan(data,q).ids),b=sortedIds(indexQuery(idx,q).ids);return a.length===b.length&&a.every((v,i)=>v===b[i]);});
      rows.push({size:n,batch,scanMs:s.medianMs,indexQueryMs:ix.medianMs,indexBuildMs:build.medianMs,indexTotalMs:build.medianMs+ix.medianMs,scanChecks:s.result.checks,indexChecks:ix.result.checks,matched:s.result.checksum,correct:exact,estIndexBytes:n*16,scanSamples:s.samplesMs,indexSamples:ix.samplesMs});
    }
  }
  const crossover=rows.filter(x=>x.batch===256&&x.correct&&x.indexTotalMs<x.scanMs).map(x=>x.size);
  return {rows,crossoverAtBatch256:crossover.length?Math.min(...crossover):null,allCorrect:rows.every(r=>r.correct),note:'All timings are measured in the current JS runtime. Index memory is a simple 16-byte/entry model, not heap telemetry. Index build time is included in total.'};
}
const api={queryMatches,scan,oracle,costModels,createPriceIndex,indexQuery,timed,layoutExperiment,gpuNumaTrace,growBuffer,fingerprint,duplicateAnalysis,forcedCollision,importProduct,makeTextCache,textSearchSlow,textSearchFast,benchmarkProfile,milestone};
root.MarketEngine=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
