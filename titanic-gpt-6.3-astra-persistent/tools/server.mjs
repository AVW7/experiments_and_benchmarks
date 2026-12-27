import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {resolve,extname,sep} from 'node:path'
const root=resolve('.'), port=Number(process.env.PORT||43817)
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'}
const server=createServer(async(req,res)=>{
  try{
    let path=new URL(req.url,'http://localhost').pathname
    if(path==='/')path='/page.html'
    if(path==='/build'){res.writeHead(302,{location:'/build/'+new URL(req.url,'http://localhost').search});return res.end()}
    if(path==='/build/')path='/build/index.html'
    if(path==='/favicon.ico'){res.writeHead(204);return res.end()}
    const file=resolve(root,'.'+path)
    if(!file.startsWith(root+sep)||!/^\/(app\.js|page\.html|style\.css|assets\/[\w.-]+|build\/(?:assets\/)?[\w.-]+)$/.test(path))throw Error('not found')
    const data=path==='/app.js'?(await build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',target:'es2022',
      banner:{js:'(function titanicViewer(){'},footer:{js:'})();'},logLevel:'silent'})).outputFiles[0].contents:await readFile(file)
    res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(data)
  }catch(err){res.writeHead(404);res.end('Not found');if(err.errors)console.error(err.errors)}
})
server.listen(port,'127.0.0.1',()=>console.log('Titanic preview at http://127.0.0.1:'+port+'/'))
