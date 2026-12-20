// In-memory, per-instance. Swap for Upstash/Vercel KV in production (see README).
const hits=new Map<string,{n:number;t:number}>();
export function limited(ip:string,max=20,windowMs=6e4){const now=Date.now(),h=hits.get(ip);
 if(!h||now-h.t>windowMs){hits.set(ip,{n:1,t:now});return false}return ++h.n>max}
