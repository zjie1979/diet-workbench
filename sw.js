'use strict';
// Store only the workbench shell. Some older sibling apps clear shared Cache Storage on upgrade.
const version='20261213-2';
const root=self.registration.scope;
const files=['index.html','styles.css','app.js','icons.js','catalog.js','today.js','manifest.webmanifest','bowl.svg','icons/apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png'];
const db=new Promise((resolve,reject)=>{
 const open=indexedDB.open('diet-workbench-static',1);
 open.onupgradeneeded=()=>open.result.createObjectStore('shell');
 open.onsuccess=()=>resolve(open.result);
 open.onerror=()=>reject(open.error);
});
async function transaction(mode,work){
 const con=await db;
 return new Promise((resolve,reject)=>{
  const tx=con.transaction('shell',mode);
  const req=work(tx.objectStore('shell'));
  tx.oncomplete=()=>resolve(req?.result);
  tx.onabort=()=>reject(tx.error);
 });
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const resources=await Promise.all(files.map(async file=>{
  const res=await fetch(new URL(file,root),{cache:'reload'});
  if(!res.ok)throw Error(file);
  return [file,{data:await res.arrayBuffer(),type:res.headers.get('Content-Type')}];
 }));
 await transaction('readwrite',store=>{
  for(const [file,item] of resources)store.put(item,version+'/'+file);
 });
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await transaction('readwrite',s=>{
  const cursor=s.openCursor();
  cursor.onsuccess=()=>{
   const item=cursor.result;
   if(item){if(!item.key.startsWith(version+'/'))item.delete();item.continue()}
  };
 });
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const file=req.url.slice(root.length).split('?')[0]||'index.html';
 if(!files.includes(file))return;
 e.respondWith((async()=>{
  const entry=await transaction('readonly',s=>s.get(version+'/'+file)).catch(()=>null);
  return entry?new Response(entry.data,{headers:{'Content-Type':entry.type}}):fetch(req);
 })());
});
