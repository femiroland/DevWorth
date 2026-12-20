export type Kind="profile"|"repo"|"website"|null;
export function detect(raw:string):{kind:Kind;value:string;error?:string}{
 const s=raw.trim();if(!s)return{kind:null,value:"",error:"Enter a GitHub username, repository, or website."};
 const gh=s.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^\/\s?#]+)(?:\/([^\/\s?#]+))?/i);
 if(gh)return gh[2]?{kind:"repo",value:`${gh[1]}/${gh[2].replace(/\.git$/,"")}`}:{kind:"profile",value:gh[1]};
 if(/^[\w.-]+\/[\w.-]+$/.test(s))return{kind:"repo",value:s};
 if(/^https?:\/\//i.test(s)||(/^[a-z\d-]+(\.[a-z\d-]+)+(\/.*)?$/i.test(s)))return{kind:"website",value:s.replace(/^https?:\/\//i,"")};
 if(/^@?[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(s))return{kind:"profile",value:s.replace(/^@/,"")};
 return{kind:null,value:s,error:"That doesn't look like a username, owner/repo, or URL."}}
