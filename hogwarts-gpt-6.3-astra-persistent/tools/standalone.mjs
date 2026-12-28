import {execFileSync} from 'node:child_process'
import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const assets=Object.fromEntries(readdirSync('./assets').filter(f=>f.endsWith('.jpg')).map(f=>[f,'data:image/jpeg;base64,'+read('assets/'+f).toString('base64')]))
const font='data:font/woff2;base64,'+read('assets/Cinzel.woff2').toString('base64')
const js=execFileSync(process.env.ESBUILD||'esbuild',['src/main.js','--bundle','--format=esm','--minify','--target=es2022','--alias:three=./vendor/three.module.js'],{encoding:'utf8',maxBuffer:8388608})
const source='globalThis.embeddedMedia='+JSON.stringify(assets)+';\n'+js.replaceAll('</script','<\\/script')
const css=read('src/style.css','utf8').replace('../assets/Cinzel.woff2',font)
const licenses=['vendor/LICENSE','vendor/Cinzel-OFL.txt'].map(file=>read(file,'utf8')).join('\n')
const html=read('index.html','utf8').replace(/<link rel="stylesheet".+>/,()=>'<style>'+css+'</style>')
 .replace(/<script type="importmap">.*?<\/script>/,'')
 .replace('<script type="module" src="./src/main.js"></script>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script>\n<script type="module">'+source+'</script>')
write('Hogwarts.html',html)
console.log('Built',resolve('Hogwarts.html'),(html.length/1048576).toFixed(1)+' MiB')
