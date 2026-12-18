// Team Vexryn: public, fixed-roster stats relay. No secret or raw profile is returned.
const ROSTER = Object.freeze({
  xyloo: "76561198998256189",
  piesang: "76561199778733993",
  vortexxxx: "76561198026210094",
  madkmc: "76561198311851014",
  an4vr1n: "76561198019298244"
});
const ORIGIN = "https://edwinlec.github.io";
const TTL = 1800;
const API = "https://api-public.cs-prod.leetify.com/v3/profile";
const finite = x => typeof x === "number" && Number.isFinite(x) ? x : null;
function sanitize(d, id) {
  if (d?.privacy_mode !== "public" || String(d.steam64_id) !== id) return null;
  return {
    ranks: {leetify: finite(d.ranks?.leetify), premier: finite(d.ranks?.premier), faceit: finite(d.ranks?.faceit)},
    winrate: finite(d.winrate),
    rating: {aim: finite(d.rating?.aim), positioning: finite(d.rating?.positioning), utility: finite(d.rating?.utility)}
  };
}
function response(data, status=200, cache="no-store") {
  return Response.json(data, {status,headers:{
    "Access-Control-Allow-Origin":ORIGIN,
    "Cache-Control":cache,
    "X-Content-Type-Options":"nosniff"
  }});
}
let pending;
async function retrieve(env) {
  const players = {};
  let failed = false;
  let unavailable = 0;
  // A fixed roster prevents a public arbitrary-player lookup using the credential.
  await Promise.all(Object.entries(ROSTER).map(async ([key,id])=>{
    try {
      const r=await fetch(API+"?steam64_id="+id, {
        headers:{Authorization:"Bearer "+env.LEETIFY_API_KEY},
        redirect:"error",signal:AbortSignal.timeout(10000)
      });
      if(r.status===404 || r.status===403){unavailable++;return;}
      if(!r.ok){failed=true;return;}
      const d=sanitize(await r.json(),id);
      if(d) players[key]=d; else unavailable++;
    } catch {failed=true;}
  }));
  return {players, unavailable, failed, fetchedAt:new Date().toISOString(), expiresAt:new Date(Date.now()+TTL*1000).toISOString()};
}
export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if(url.pathname!=="/stats" || url.search) return response({error:"Not found"},404);
    if(request.method!=="GET") return response({error:"Method not allowed"},405);
    const origin=request.headers.get("Origin");
    if(origin && origin!==ORIGIN) return response({error:"Origin not allowed"},403);
    if(!env.LEETIFY_API_KEY) return response({error:"Stats service not configured"},503);
    const key=new Request(url.origin+"/stats");
    const cache=caches.default;
    const hit=await cache.match(key);
    if(hit) {
      const d=await hit.json();
      if(Date.parse(d.expiresAt)>Date.now()) return response(d);
      await cache.delete(key);
    }
    if(!pending) pending=(async()=>{
      const d=await retrieve(env);
      // Short cache on upstream failure to avoid hammering rate limits.
      // Store only the sanitized fields, never longer than 30 minutes.
      const ttl=d.failed?60:TTL;
      d.expiresAt=new Date(Date.now()+ttl*1000).toISOString();
      await cache.put(key,response(d,200,"public, max-age="+ttl));
      return d;
    })().finally(()=>{pending=undefined;});
    return response(await pending);
  }
};