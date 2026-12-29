import {put,list} from '@vercel/blob';
import {timingSafeEqual,randomUUID} from 'node:crypto';
const names=['January','February','March','April','May','June','July','August','September','October','November','December'];
const empty=()=>({months:names.map(title=>({title,subtitle:'',story:'',quote:'',spotify:'',photos:[]})),finalMessage:''});
const photoURL=s=>typeof s==='string'&&/^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/365-photos\//i.test(s);
const str=(v,max)=>typeof v==='string'?v.slice(0,max):'';
function authorized(req){const key=process.env.EDITOR_PASSWORD||'';const val=(req.headers.authorization||'').replace(/^Bearer /,'');const a=Buffer.from(key),b=Buffer.from(val);return a.length>0&&a.length===b.length&&timingSafeEqual(a,b);}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET'){
  try{
   const found=await list({prefix:'365-data/published.json',limit:10});
   const file=found.blobs.find(b=>b.pathname==='365-data/published.json');
   if(!file)return res.status(200).json(empty());
   const response=await fetch(file.url,{cache:'no-store'});
   if(!response.ok)throw new Error('read');
   return res.status(200).json(await response.json());
  }catch(e){return res.status(500).json({error:'Storage unavailable'});}
 }
 if(req.method!=='POST')return res.status(405).json({});
 if(!authorized(req))return res.status(401).json({});
 try{
  const d=req.body;
  if(d?.action==='upload'){
   const m=typeof d.image==='string'&&d.image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
   if(!m)return res.status(400).json({error:'Invalid image'});
   const bytes=Buffer.from(m[1],'base64');
   if(bytes.length>2*1024*1024)return res.status(413).json({error:'Image too large'});
   const blob=await put('365-photos/'+randomUUID()+'.jpg',bytes,{access:'public',contentType:'image/jpeg',addRandomSuffix:false,cacheControlMaxAge:60});
   return res.status(200).json({url:blob.url});
  }
  if(!Array.isArray(d?.months)||d.months.length!==12||d.months.some(m=>!m||!Array.isArray(m.photos)||m.photos.length>5||m.photos.some(p=>!photoURL(p))))return res.status(400).json({error:'Invalid data'});
  const months=d.months.map(m=>({title:str(m.title,300),subtitle:str(m.subtitle,1000),story:str(m.story,20000),quote:str(m.quote,5000),spotify:str(m.spotify,1000),photos:m.photos}));
  await put('365-data/published.json',JSON.stringify({months,finalMessage:str(d.finalMessage,20000)}),{access:'public',contentType:'application/json',addRandomSuffix:false,allowOverwrite:true,cacheControlMaxAge:60});
  return res.status(200).json({ok:true});
 }catch(e){return res.status(500).json({error:'Storage unavailable'});}
}
