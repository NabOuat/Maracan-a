// Serveur de production : le dossier dist et les deux formulaires. Node 22.19 ou plus récent.
import {createServer} from 'node:http'
import {createReadStream,statSync,readFileSync} from 'node:fs'
import {brotliCompressSync,gzipSync,constants} from 'node:zlib'
import {join,extname,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inbox} from './inbox.mjs'
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4'}
export function serveur(dist=fileURLToPath(new URL('./dist',import.meta.url))){
 const api=inbox(),legers=new Map()
 // Textes compressés une fois, gardés en mémoire.
 function leger(file,info,mode){
  const cle=mode+file+info.mtimeMs
  if(!legers.has(cle)){const b=readFileSync(file);legers.set(cle,mode==='br'?brotliCompressSync(b,{params:{[constants.BROTLI_PARAM_QUALITY]:11}}):gzipSync(b,{level:9}))}
  return legers.get(cle)
 }
 const server=createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','SAMEORIGIN')
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
  api.handler(req,res,()=>{
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end()}
   let file,info
   try{
    const path=decodeURIComponent(req.url.split('?')[0])
    file=join(dist,path.endsWith('/')?path+'index.html':path)
    if(!file.startsWith(dist+sep))throw Error()
    info=statSync(file)
    if(!info.isFile())throw Error()
   }catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Page introuvable')}
   const head={'Content-Type':types[extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Last-Modified':info.mtime.toUTCString(),
    'Cache-Control':/^\/(assets|lite\/v-[^/]+)\//.test(req.url)?'public,max-age=31536000,immutable':extname(file)==='.html'?'no-cache':'public,max-age=86400'}
   const accepte=req.headers['accept-encoding']||'',mode=/\bbr\b/.test(accepte)?'br':/\bgzip\b/.test(accepte)?'gzip':''
   if(['.html','.js','.css','.json','.svg'].includes(extname(file))){
    head.Vary='Accept-Encoding'
    if(mode&&info.size>600){const b=leger(file,info,mode);res.writeHead(200,{...head,'Accept-Ranges':'none','Content-Encoding':mode,'Content-Length':b.length});return res.end(req.method==='HEAD'?undefined:b)}
   }
   // Lecture par morceaux : nécessaire aux vidéos.
   const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
   let start=0,end=info.size-1
   if(m&&(m[1]||m[2])){
    if(m[1]){start=+m[1];if(m[2])end=Math.min(end,+m[2])}else start=Math.max(0,info.size-m[2])
    if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+info.size});return res.end()}
    head['Content-Range']=`bytes ${start}-${end}/${info.size}`
   }
   res.writeHead(head['Content-Range']?206:200,{...head,'Content-Length':info.size?end-start+1:0})
   if(req.method==='HEAD'||!info.size)return res.end()
   createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
  })
 })
 server.on('close',api.close)
 return server
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const port=+process.env.PORT||8080,host=process.env.HOST||'127.0.0.1'
 serveur().listen(port,host,()=>console.log(`Maracan’a ’27 : http://${host}:${port}`))
}
