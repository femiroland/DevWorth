import type {Metadata} from "next";
export function ogMeta(title:string,description:string,img:string):Metadata{
 return{title,description,openGraph:{title,description,type:"website",images:[{url:img,width:1200,height:630,alt:title}]},twitter:{card:"summary_large_image",title,description,images:[img]}}}
