export default function Slabs(){return(
 <div aria-hidden className="relative mx-auto h-40 w-56 [perspective:900px]">
  {[0,1,2].map(i=><div key={i} className="metal slab absolute left-1/2 h-24 w-36 -translate-x-1/2 rounded-md" style={{bottom:i*22,animationDelay:`${i*-1.2}s`,opacity:1-i*0.12}}/>)}
 </div>)}
