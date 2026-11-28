'use strict';
const assert=require('node:assert/strict');
const D=require('../src/data.js');
const E=require('../src/engine.js');
let passed=0;
function check(label,cb){try{cb();console.log('PASS',label);passed++;}catch(e){console.error('FAIL',label);throw e;}}
check('Hand-trace fixture has 20 required fields',()=>{assert.equal(D.FIXTURE.length,20);for(const p of D.FIXTURE){assert.deepEqual(Object.keys(p).sort(),['category','description','id','price','stock','title','version'].sort());}});
check('Hand checked in-stock laptops below 60000',()=>{assert.deepEqual(E.scan(D.FIXTURE).ids,D.EXPECTED_LAPTOP_IDS);assert.deepEqual(E.oracle(D.FIXTURE,{category:'Laptops',maxPrice:60000,inStock:true}),D.EXPECTED_LAPTOP_IDS);});
check('Modelled I/O work and parallel span',()=>{assert.equal(E.costModels(20,8,4).externalBlockReads,3);assert.equal(E.costModels(20,8,4).idealSpan,7);});
check('Full index and independent scan ID agreement at 3 sizes',()=>{for(const n of [20,1000,5000]){const arr=D.generateProducts(n),idx=E.createPriceIndex(arr);for(const c of ['Laptops','Audio','All'])for(const price of [0,60000,200000])for(const inStock of [true,false]){const q={category:c,maxPrice:price,inStock};assert.deepEqual(E.scan(arr,q).ids.sort(),E.indexQuery(idx,q).ids.sort());}}});
check('Sequential and scattered layout operations preserve matches',()=>{const a=E.layoutExperiment(1000,3);assert.equal(a.consistent,true);assert.ok(a.visits===3000);});
check('Capacity 1,2,4,8 and copy accounting',()=>{const t=E.growBuffer(16);assert.deepEqual(t.rows.slice(0,9).map(x=>x.capacity),[1,2,4,4,8,8,8,8,16]);assert.deepEqual(t.rows.slice(0,9).map(x=>x.copied),[0,1,2,0,4,0,0,0,8]);assert.equal(t.totalCopies,15);assert.equal(t.amortizedUpper,3);assert.ok(t.creditsNonnegative);});
check('No fingerprint collision is treated as exact equality',()=>{for(const bits of [2,3,4]){const c=E.forcedCollision(bits);assert.notEqual(c.a,c.b);assert.equal(E.fingerprint(c.a,bits),E.fingerprint(c.b,bits));}const d=E.duplicateAnalysis(D.FIXTURE,3);assert.ok(d.duplicates.some(x=>x.left==='P00017'&&x.right==='P00018'));assert.ok(d.collisionChecks>0);});
check('Import validation and exact duplicate confirmation',()=>{const item={id:'P01111',title:'Demo',category:'Audio',price:950,stock:1,description:D.FIXTURE[16].description};const found=E.importProduct(D.FIXTURE,item,3);assert.equal(found.ok,true);assert.deepEqual(found.confirmed.sort(),['P00017','P00018']);assert.equal(E.importProduct(D.FIXTURE,{...item,id:'P00001'}).ok,false);assert.equal(E.importProduct(D.FIXTURE,{...item,id:'P99999',stock:-1}).ok,false);});
check('Profile output and identical substring counts',()=>{const a=E.benchmarkProfile(D.generateProducts(250),16,3);assert.ok(a.correct);assert.equal(a.beforeMs>=0,true);assert.equal(a.rawSamples.before.length,3);});
check('Milestone 15 independent ID-set correctness checks',()=>{const r=E.milestone([20,250,1000],[1,8],D.generateProducts);assert.equal(r.rows.length,6);assert.equal(r.allCorrect,true);for(const row of r.rows){assert.ok(row.scanMs>=0);assert.ok(row.indexTotalMs>=row.indexBuildMs);}});
console.log(`\n${passed} tests passed.`);
