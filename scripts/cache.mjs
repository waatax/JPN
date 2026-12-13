import fs from "node:fs";
import { createHash } from "node:crypto";
const index = {};
// 影片台詞（V*）與影片插圖不預載，首次觀看時才快取，維持離線安裝大小
const tracks = fs
  .readdirSync("dist/audio")
  .filter((f) => !f.startsWith("V"))
  .sort();
for (let i = 0; i < tracks.length; i += 50) {
  const pack = "voices-" + i + ".bin",
    parts = [];
  let offset = 0;
  for (const f of tracks.slice(i, i + 50)) {
    const b = fs.readFileSync("dist/audio/" + f);
    index["audio/" + f] = [pack, offset, offset + b.length];
    parts.push(b);
    offset += b.length;
  }
  fs.writeFileSync("dist/" + pack, Buffer.concat(parts));
}
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter(
    (f) =>
      fs.statSync("dist/" + f).isFile() &&
      f !== "sw.js" &&
      !f.startsWith("audio") &&
      // 單字整組 MP3（每檔約 3 MB）提供下載，不放進離線安裝
      !f.startsWith("words") &&
      (!f.startsWith("video") || /(-thumb|roadmap)\.svg$/.test(f)),
  )
  .map((f) => f.replaceAll("\\", "/"));
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(fs.readFileSync("dist/" + f));
fs.writeFileSync(
  "dist/sw.js",
  `
const name='jpn-'+${JSON.stringify(hash.digest("hex").slice(0, 16))},files=${JSON.stringify(files)}
const index=${JSON.stringify(index)}
self.oninstall=e=>e.waitUntil((async()=>{const c=await caches.open(name);for(let i=0;i<files.length;i+=16)await c.addAll(files.slice(i,i+16).map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()})())
self.onactivate=e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('jpn-')&&k!==name)await caches.delete(k);await clients.claim()})())
self.onfetch=e=>{if(!e.request.url.startsWith(self.registration.scope)||e.request.method!=='GET')return;e.respondWith((async()=>{const cache=await caches.open(name),track=index[e.request.url.slice(self.registration.scope.length).split("?")[0]];let r;if(Array.isArray(track)){const pack=await cache.match(track[0]);if(pack)r=new Response((await pack.blob()).slice(track[1],track[2],"audio/mpeg"))}else r=await cache.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true,ignoreVary:true});if(!r){r=await fetch(e.request);if(r.status===200&&(e.request.url.includes('/audio/V')||e.request.url.includes('/video/')))cache.put(e.request,r.clone()).catch(()=>{});return r}let range=e.request.headers.get('range');if(!range)return r;let b=await r.blob(),[a,z]=range.slice(6).split('-'),start=Number(a),end=z?Math.min(+z,b.size-1):b.size-1;return new Response(b.slice(start,end+1),{status:206,headers:{'Content-Type':b.type,'Content-Range':'bytes '+start+'-'+end+'/'+b.size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}})})())}
`,
);
