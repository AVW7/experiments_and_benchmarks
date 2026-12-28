import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { texture } from './graphics.js'

// Render a small, blurred mirrored view into the polished concrete.
export function polishedFloor(geo, ctx) {
  const geometry = geo.clone().rotateX(Math.PI / 2)
  const mirror = new Reflector(geometry, {
    textureWidth: 640,
    textureHeight: 384,
    multisample: 0,
    clipBias: 0.001,
    shader: {
      uniforms: { ...Reflector.ReflectorShader.uniforms, concrete: { value: null } },
      vertexShader: `
   uniform mat4 textureMatrix;
   varying vec4 reflection;
   varying vec2 floorUv;
   varying float grazing;
   void main(){
    floorUv=uv;
    reflection=textureMatrix*vec4(position,1.);
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;
    grazing=1.-abs(normalize(cameraPosition-p).y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
      fragmentShader: `
   varying vec4 reflection;
   varying vec2 floorUv;
   varying float grazing;
   uniform sampler2D tDiffuse;
   uniform sampler2D concrete;
   void main(){
    vec3 base=texture2D(concrete,floorUv).rgb;
    vec2 uv=reflection.xy/reflection.w;
    vec3 reflected=vec3(0.);
    for(int i=-2;i<=2;i++)for(int j=-1;j<=1;j++){
     vec4 r=texture2D(tDiffuse,uv+vec2(float(j)*.002,float(i)*.0035));
     reflected+=mix(base,r.rgb,r.a)/15.;
    }
    bool garden = (floorUv.x<.099 && floorUv.y<.542) || (floorUv.x<.236 && floorUv.y<.183);
    gl_FragColor=vec4(mix(base,reflected,garden ? .035 : .14+.18*grazing),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
    },
  })
  mirror.material.uniforms.concrete.value = texture(ctx)
  mirror.rotation.x = -Math.PI / 2
  return mirror
}
