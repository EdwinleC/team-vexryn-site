import {test} from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.mjs";
const url="https://example.workers.dev/stats";
test("fixed roster, safe key, cache, privacy and failures",async()=>{
 const originalFetch=globalThis.fetch;
 const storage=new Map();
 globalThis.caches={default:{
   async match(k){return storage.get(k.url)?.clone()},
   async put(k,r){storage.set(k.url,r.clone())},
   async delete(k){storage.delete(k.url)}
 }};
 let calls=[];
 try {
 globalThis.fetch=async (u,o)=>{
   calls.push(u);
   assert.equal(o.headers.Authorization,"Bearer test-key");
   assert.equal(o.redirect,"manual");
   const id=new URL(u).searchParams.get("steam64_id");
   if(id==="76561199778733993")return Response.json({error:"private"},{status:404});
   if(id==="76561198026210094")return Response.json({privacy_mode:"private",steam64_id:id,ranks:{leetify:99}});
   if(id==="76561198311851014")return Response.json({error:"busy"},{status:429});
   return Response.json({privacy_mode:"public",steam64_id:id,ranks:{leetify:2.1,premier:18000,faceit:9,extra:"not published"},rating:{aim:80,positioning:70,utility:60},winrate:0.6,recent_matches:["never publish"]});
 };
 const env={LEETIFY_API_KEY:"test-key"};
 const res=await worker.fetch(new Request(url,{headers:{Origin:"https://edwinlec.github.io"}}),env);
 assert.equal(res.status,200);
 const data=await res.json();
 assert.equal(calls.length,5); assert.equal(data.failed,true);
 assert.deepEqual(Object.keys(data.players).sort(),["an4vr1n","xyloo"]);
 assert.equal(data.players.xyloo.ranks.leetify,2.1);
 assert.ok(!JSON.stringify(data).includes("test-key"));
 assert.ok(!JSON.stringify(data).includes("never publish"));
 assert.ok(Date.parse(data.expiresAt)-Date.now()<=60000);
 await worker.fetch(new Request(url),env); assert.equal(calls.length,5);
 assert.equal((await worker.fetch(new Request(url+"?steam64_id=1"),env)).status,404);
 assert.equal((await worker.fetch(new Request(url,{headers:{Origin:"https://other.example"}}),env)).status,403);
 assert.equal((await worker.fetch(new Request(url),{})).status,503);
 storage.clear();
 globalThis.fetch=async(u)=>Response.json({privacy_mode:"public",steam64_id:new URL(u).searchParams.get("steam64_id"),ranks:{leetify:1},rating:{aim:50},winrate:0.5});
 const good=await (await worker.fetch(new Request(url),env)).json();
 assert.equal(Object.keys(good.players).length,5);
 assert.ok(Date.parse(good.expiresAt)-Date.now()<=1800000);
 }finally {globalThis.fetch=originalFetch;}
});

test("concurrent cache misses do not share upstream work",async()=>{
 const originalFetch=globalThis.fetch;
 const originalCaches=globalThis.caches;
 let calls=0;
 let unblock;
 const barrier=new Promise(resolve=>{unblock=resolve});
 try {
  globalThis.caches={default:{
   async match(){return undefined},
   async put(){},
  }};
  globalThis.fetch=async(u)=>{
   calls++;
   await barrier;
   return Response.json({privacy_mode:"public",steam64_id:new URL(u).searchParams.get("steam64_id")});
  };
  const env={LEETIFY_API_KEY:"test-key"};
  const a=worker.fetch(new Request(url),env);
  const b=worker.fetch(new Request(url),env);
  await new Promise(resolve=>setImmediate(resolve));
  unblock();
  const results=await Promise.all([a,b]);
  assert.equal(calls,10);
  for(const res of results) assert.equal(Object.keys((await res.json()).players).length,5);
 }finally {
  unblock?.();
  globalThis.fetch=originalFetch;
  globalThis.caches=originalCaches;
 }
});
