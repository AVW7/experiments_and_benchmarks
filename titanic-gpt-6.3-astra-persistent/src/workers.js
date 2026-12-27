// The hosted JS is normally cached, but hosts can also send no-store.
// Share one in-memory copy of the shipped function with both workers.
// The offline copy keeps its embedded sound data entirely on the page.
const script=typeof document!=='undefined'&&document.currentScript
let source
function workerURL(){
 if(source)return source
 if(typeof titanicViewer==='function'){
   const code=Function.prototype.toString.call(titanicViewer)
   source=URL.createObjectURL(new Blob(['(',code,')();'],{type:'text/javascript'}))
 }else{
   // Unwrapped development bundle, or a manually inlined copy.
   source=script.src||URL.createObjectURL(new Blob([script.textContent],{type:'text/javascript'}))
 }
 return source
}
export function taskWorker(name){
 if(!script||typeof Worker==='undefined')return null
 try{return new Worker(workerURL(),{name})}catch{
   if(script.src)try{return new Worker(script.src,{name})}catch{}
   return null
 }
}
