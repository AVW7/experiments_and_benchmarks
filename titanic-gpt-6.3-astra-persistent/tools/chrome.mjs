import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {once} from 'node:events'

const root=fileURLToPath(new URL('../',import.meta.url))
export const offline=pathToFileURL(resolve(root,'Titanic-What-If.html')).href
export function chrome(){
 return chromium.launch({channel:'chrome',headless:true,args:[
    '--enable-gpu','--disable-background-timer-throttling',
    '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'
 ]})
}
export async function serve(){
 const types={css:'text/css',js:'text/javascript',html:'text/html',mp3:'audio/mpeg'}
 const server=createServer(async(req,res)=>{
  try{
   let name=new URL(req.url,'http://localhost').pathname
   if(name==='/')name='/index.html'
   if(!/^\/(?:index\.html|style\.css|app\.js|assets\/[a-z]+\.mp3)$/.test(name))throw Error()
   const ext=name.slice(1).split('.').at(-1)
   const file=await readFile(resolve(root,'build',name.slice(1)))
   res.writeHead(200,{'content-type':types[ext],'content-length':file.length,'cache-control':'no-store'})
   res.end(file)
  }catch{res.writeHead(404).end()}
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 return {url:'http://127.0.0.1:'+server.address().port+'/',stop:()=>server.close()}
}
