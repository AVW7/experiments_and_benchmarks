// Build the same project in two forms. The hosted entry defers the
// audio files until the first Sound gesture. The local entry is one file.
import {clips} from '../src/audio.js'
import {build,transform} from 'esbuild'
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=path=>readFile(path,'utf8')
const dir='build',single='Titanic-What-If.html'
await mkdir(dir+'/assets',{recursive:true})
const [html,css,license,bundle]=await Promise.all([
  read('page.html'),read('style.css'),read('node_modules/three/LICENSE'),
  build({entryPoints:['src/main.js'],format:'iife',platform:'browser',bundle:true,
         // Give both workers access to the code already delivered to the page.
         // This wrapper excludes the inline audio and the DOM from the copy.
         banner:{js:'(function titanicViewer(){'},footer:{js:'})();'},
         minify:true,legalComments:'inline',target:'es2022',charset:'utf8',write:false})
])
const script='/*!\n'+license.trim()+'\n*/\n'+bundle.outputFiles[0].text
const style=(await transform(css,{loader:'css',minify:true,charset:'utf8'})).code
const media={}
for(const name of clips){
 const file='assets/'+name+'.mp3'
 const audio=await readFile(file)
 assert(audio.length>32768,'Unexpected audio length for '+name)
 media[name]='data:audio/mpeg;base64,'+audio.toString('base64')
 await copyFile(file,dir+'/'+file)
}
const include='globalThis.titanicSounds='+JSON.stringify(media)+';\n'+script
const inline=html
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+style+'</style>')
 .replace('<script src="app.js"></script>',()=>'<script>'+include.replaceAll(/<\/script/gi,'<\\/script')+'</script>')
assert(!/<(?:link|script|img)\b[^>]*(?:src|href)="(?!data:)/i.test(inline))
assert.equal((inline.match(/<\/script>/gi)||[]).length,1)
assert(!/\/Users\/|file:\/\//i.test(inline),'Local reference found in the export')
await Promise.all([
 writeFile(dir+'/index.html',html),writeFile(dir+'/style.css',style),
 writeFile(dir+'/app.js',script),writeFile(single,inline)
])
const size=b=>(b/1024).toFixed(0)+' KiB'
console.log('Hosted initial files',size(Buffer.byteLength(html+style+script)),size(gzipSync(html+style+script).length),'with gzip')
console.log('Self-contained',single,size(Buffer.byteLength(inline)))
