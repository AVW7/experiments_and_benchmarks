import { T } from './art.js'
import { blastShader, blastUniforms } from './blast.js'
// Sample the depth buffer in camera-space metres for small creases and contact shadows.
export function lighting(renderer, scene, cam, ctl) {
  const rt = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 4,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const uniforms = {
    ...blastUniforms(cam),
    frame: { value: rt.texture },
    depth: { value: rt.depthTexture },
    px: { value: new T.Vector2() },
    clip: { value: new T.Vector2(cam.near, cam.far) },
    focus: { value: 0 },
    magnification: { value: 0 },
  }
  let post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const shader = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
 varying vec2 pos;
 void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 uniform sampler2D frame,depth;
 uniform vec2 px,clip;
 uniform float focus,magnification;
 varying vec2 pos;
 ${blastShader}
 float metres(vec2 uv){
 float z=texture2D(depth,uv).r;
 return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));}
 void main(){
 float z=metres(pos);
 float radius=clamp(.175*magnification/z,5.0,62.);
 float start=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 vec2 axis=vec2(cos(start),sin(start));
 float occ=0.;
 vec3 base=texture2D(frame,pos).rgb;
 float blur=clamp((abs(z-focus)-.43)*2.85,0.,4.)*(1.-smoothstep(3.5,9.,focus));
 vec3 soft=base;
 for(int i=0;i<12;i++){
 axis=mat2(-.7374,.67549,-.67549,-.7374)*axis;
 float frac=(float(i)+.5)/12.;
 float d=1.2+radius*frac*frac;
 vec2 offset=axis*px*d;
 float a=z-metres(pos+offset), b=z-metres(pos-offset);
 float gate=d*z/magnification;
 vec2 delta=vec2(a,b);
 vec2 v=delta/(abs(delta)+gate);
 v*=1.-smoothstep(vec2(.12),vec2(.56),abs(delta));
 occ+=max(0.,v.x+v.y-.065);
 if(blur>.1)soft+=texture2D(frame,pos+blur*sqrt(frac)*axis*px).rgb;
 }
 if(blur>.1)base=soft/13.;
 base*=exp(-.13*occ);
 if(explosion.w>=0.)base=detonation(base,z,start/6.28318);
 vec2 edge=pos-.5;
 base*=1.04-.56*dot(edge,edge);
 gl_FragColor=vec4(base,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader))
  renderer.info.autoReset = false
  const size = new T.Vector2()
  return function render() {
    renderer.info.reset()
    renderer.getDrawingBufferSize(size)
    rt.setSize(size.x, size.y)
    const flash = scene.userData.flash
    uniforms.explosion.value.copy(flash)
    uniforms.px.value.set(1 / size.x, 1 / size.y)
    uniforms.focus.value = cam.position.distanceTo(ctl.target)
    uniforms.magnification.value =
      size.y * cam.projectionMatrix.elements[5] * 0.5
    renderer.info.autoReset = true
    renderer.setRenderTarget(rt)
    renderer.render(scene, cam)
    renderer.info.autoReset = false
    renderer.setRenderTarget(null)
    renderer.render(post, ortho)
  }
}
