// Linear view depth is stored alongside visibility. Nearest-depth slopes
// suppress the false dark silhouettes produced by central differencing a
// foreground edge. The radius is specified in ship metres.
export const depth= `
uniform vec2 pixels;
uniform vec3 optics;
uniform sampler2D zbuf;
float linearDepth(vec2 p) {
 float z=texture2D(zbuf,p).x;
 return optics.x/(1.-z*(1.-optics.x/optics.y));
}
`
export const ambient=depth+`
uniform vec2 field;
vec2 sampleCenter;
vec3 positionAt(vec2 p){
 p=(floor(p*pixels)+.5)/pixels;
 float dist=linearDepth(p);
 return vec3((p-.5)*field,-1.)*dist;
}
vec3 delta(vec3 c,vec2 d) {
 vec3 a=positionAt(sampleCenter+d)-c;
 vec3 b=c-positionAt(sampleCenter-d);
 return abs(a.z)<abs(b.z)?a:b;
}
void main(){
 vec2 stepUV=1./pixels;
 sampleCenter=(floor(gl_FragCoord.xy)*2.+.5)/pixels;
 vec3 p=positionAt(sampleCenter);
 float r=clamp(-p.z*.136,.037,.81);
 float z=-p.z;
 if(z>84.){gl_FragColor=vec4(1.,z,0.,1.);return;}
 vec3 dx=delta(p,vec2(stepUV.x,0.));
 vec3 dy=delta(p,vec2(0.,stepUV.y));
 vec3 N=normalize(cross(dx,dy));
 if(dot(p,N)>0.)N=-N;
 float spin=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.28318;
 vec2 dir=vec2(cos(spin),sin(spin));
 vec2 radius=r/(z*field);
 float shade=0.;
 // Spiral disk, biased towards the contact patch.
 for(int j=0;j<18;j++){
   float s=(float(j)+.64)/18.;
   vec2 coord=sampleCenter+dir*(radius*(.78*s*s+.22*s)+1.42*stepUV);
   vec3 v=positionAt(coord)-p;
   float r2=dot(v,v);
   float w=max(0.,1.-r2/(r*r));
   float f=max(0.,dot(N,v)*inversesqrt(r2+1.e-9)-.063);
   shade+=w*w*f;
   dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
 }
 float occlusion=exp(-shade*.395);
 gl_FragColor=vec4(occlusion,z,0.,1.);
}`
export const defocus=depth+`
uniform sampler2D ao;
uniform float shadeAmount;
float visibility(vec2 uv,float z){
 vec2 stepUV=2./pixels;
 float vis=0.;
 float sum=0.;
 vec2 cell=uv*pixels*.5;
 vec2 root=(floor(cell)+.5)*stepUV;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 pt=root+stepUV*vec2(float(i),float(j));
   vec2 data=texture2D(ao,pt).rg;
   float dz=(data.g-z)/max(z*.018,.001);
   vec2 delta=(pt-uv)*pixels*.424;
   float w=exp(-.551*dot(delta,delta))/(1.+dz*dz);
   sum+=w;
   vis+=data.r*w;
 }
 return mix(1.,vis/max(.000001,sum),shadeAmount*(1.-smoothstep(42.,84.,z)));
}
vec3 sampleFilm(vec2 uv) {
 vec4 sampleColour=texture2D(source,uv);
 vec3 col=sampleColour.rgb;
 if(shadeAmount<=.0001)return col;
 float z=linearDepth(uv);
 // Water leaves the transmitted fraction in alpha. Rear surfaces
 // can shade the light that passed through, never the white spray.
 float ambient=mix(1.,visibility(uv,z),sampleColour.a);
 float focus=optics.z;
 float bokeh=(1.-smoothstep(.65,3.,focus))*.013*pixels.y;
 float blurSize=bokeh*min(1.7,abs((focus-z)/z)*1.37);
 if(blurSize>1.1){
  // A golden angle disk keeps tableware in focus as the camera moves.
  vec2 dir=vec2(1.,0.);
  vec3 sum=col;float wt=1.;
  for(int i=0;i<24;i++){
    float r=sqrt((float(i)+.5)/24.);
    vec2 pt=uv+dir*r*blurSize/pixels;
    float tapDepth=linearDepth(pt);
    float weight=smoothstep(.0,.5,bokeh*abs((focus-tapDepth)/tapDepth)*1.37/blurSize-.2*r);
    vec3 tap=texture2D(source,pt).rgb;
    sum+=tap*weight;
    wt+=weight;
    dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
  }
  col=mix(col,sum/wt,smoothstep(1.1,2.2,blurSize));
  ambient=mix(ambient,1.,.45*smoothstep(1.,10.,blurSize));
 }
 return col*mix(vec3(ambient),vec3(1.),.54*smoothstep(.85,1.7,col.r));
}`
