// Reuse the settled camera's colour, depth, occlusion and reflection caches.
// Query actual post-depth-test coverage, so a wall between the eye and the
// lake or a brazier also stops the corresponding animation.
export function lakeMotion(renderer,water,fire,pass,query){
 const gl=renderer.getContext(),surface=water.surface
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let now=performance.now(),phase=0,lastDraw=0,active=false,watch=false
 let fixed=query.has('still')?Number(query.get('t'))||0:null
 function allow(){return fixed===null&&!reduced.matches&&!query.has('raw')}
 function tick(t){
  if(allow())phase+=Math.min(.18,Math.max(0,t-now)*.001)
  now=t
  water.setTime(fixed??phase);fire.setTime(fixed??phase)
 }
 function coverage(mesh){
  let pending=null,running=false,visible=false
  function reset(){
   if(pending)gl.deleteQuery(pending)
   pending=null;visible=false
  }
  mesh.onBeforeRender=()=>{
   if(!watch||pending)return
   pending=gl.createQuery()
   if(pending){gl.beginQuery(gl.ANY_SAMPLES_PASSED,pending);running=true}
  }
  mesh.onAfterRender=()=>{
   if(!running)return
   gl.endQuery(gl.ANY_SAMPLES_PASSED);running=false
  }
  function read(){
   if(pending&&gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)){
    visible=!!gl.getQueryParameter(pending,gl.QUERY_RESULT)
    gl.deleteQuery(pending);pending=null
   }
   return visible
  }
  return {read,reset,get visible(){return visible}}
 }
 const lake=coverage(surface),flames=coverage(fire.mesh)
 function begin(moving){
  lake.reset();flames.reset()
  active=watch=!moving&&allow()
  lastDraw=performance.now()
  tick(lastDraw)
 }
 function end(){watch=false}
 function update(time){
  if(!active||!allow()||document.hidden||time-lastDraw<31.5)return
  const showLake=surface.visible&&lake.read(),showFire=fire.active&&flames.read()
  if(!(showLake||showFire)||document.querySelector('dialog[open]'))return
  lastDraw=time;tick(time)
  pass.lake(showLake?surface:null,showFire)
 }
 function setTime(value){
  if(value===null){fixed=null;now=performance.now()}
  else if(Number.isFinite(value))fixed=value
  tick(performance.now())
 }
 return {begin,end,update,setTime,get time(){return fixed??phase},get visible(){return lake.visible},get flames(){return flames.visible}}
}
