"use client";
import {useRouter} from "next/navigation";
const i="h-14 min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-6 backdrop-blur placeholder:text-white/35";
export default function CompareForm({a="",b=""}:{a?:string;b?:string}){const r=useRouter();
 return(<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);r.push(`/compare?a=${encodeURIComponent(String(f.get("a")))}&b=${encodeURIComponent(String(f.get("b")))}`)}} className="mt-6 flex flex-col gap-3 sm:flex-row">
  <input name="a" defaultValue={a} aria-label="First URL" placeholder="github.com/facebook/react" className={i}/><input name="b" defaultValue={b} aria-label="Second URL" placeholder="github.com/vuejs/core" className={i}/>
  <button className="metal h-14 rounded-full px-7 font-semibold text-ink">Weigh both</button></form>)}
