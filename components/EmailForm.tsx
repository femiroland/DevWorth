"use client";
import {useState} from "react";
export default function EmailForm(){const [m,setM]=useState(""),[busy,setB]=useState(false);
 async function go(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);setB(true);setM("");
  try{const r=await fetch("/api/subscribe",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:f.get("email"),consent:f.get("consent")==="on"})});const j=await r.json().catch(()=>({}));setM(j.message||j.error||"Something went wrong.")}catch{setM("Network error. Try again.")}setB(false)}
 return(<section className="mx-auto mt-24 max-w-xl" aria-labelledby="em"><h2 id="em" className="text-xl font-medium">Product updates</h2><p className="mt-1 text-sm text-white/55">Optional, and separate from your valuation.</p>
  <form onSubmit={go} className="mt-4"><div className="flex flex-col gap-3 sm:flex-row"><label htmlFor="email" className="sr-only">Email</label><input id="email" name="email" type="email" required placeholder="you@example.com" className="h-12 flex-1 rounded-full border border-white/10 bg-white/5 px-5 backdrop-blur"/><button disabled={busy} className="metal h-12 rounded-full px-6 font-semibold text-ink disabled:opacity-60">Subscribe</button></div>
  <label className="mt-3 flex gap-2 text-sm text-white/55"><input type="checkbox" name="consent" className="mt-1"/>I agree to receive occasional DevWorth product emails. I can unsubscribe any time. <a href="/privacy" className="underline">Privacy</a></label>
  <p role="status" className="mt-2 min-h-5 text-sm text-silver">{m}</p></form></section>)}
