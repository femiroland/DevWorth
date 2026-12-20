"use client";
import {useState} from "react";
const b="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm backdrop-blur hover:border-white/40";
export default function ShareBar({title,card}:{title:string;card:string}){
 const [c,setC]=useState("");
 const copy=async()=>{try{await navigator.clipboard.writeText(location.href);setC("Copied")}catch{setC("Copy failed")}setTimeout(()=>setC(""),1500)};
 const share=async()=>{if(navigator.share){try{await navigator.share({title,url:location.href})}catch{}}else copy()};
 return(<div className="mt-8 flex flex-wrap gap-3"><button className={b} onClick={copy}>{c||"Copy link"}</button><button className={b} onClick={share}>Share</button><a className={b} href={card+"&dl=1"} download>Download PNG card</a></div>)}
