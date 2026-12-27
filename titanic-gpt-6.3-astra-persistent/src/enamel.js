// The black upper hull is almost a mirror at low angles. The wake,
// the pale horizon, and warm pools from the scuttles are separate
// sources. Integrate the narrow laps and rivet rows over a pixel so
// they reduce to a broken glint in the ship-length view.
export const enamel=`
float stripProfile(float x,float s,float footprint){
 float a=s+footprint*.73;
 return (1.-smoothstep(.0,a,abs(x)))*s/a;
}
vec3 blueBlack(vec3 N,vec3 V,float powerOn,float row,float plate,float bands){
 vec2 seam=(fract(vec2(plate,bands)+.5)-.5)*vec2(8.6,1.416);
 vec2 texel=max(fwidth(p.xy),vec2(.001));
 vec4 relief=grain(p.xy*vec2(1.647,1.889));
 vec3 paint=grain(p.xy*vec2(4.18,5.77)+.341*relief.xy).rgb;
 vec2 run=grain(p.xy*vec2(9.221,.742)+relief.zw*.39).rg;
 vec3 surface=grain(p.xy*vec2(13.62,14.36)+.85*paint.zx).rgb;
 float panel=grain(vec2(floor(plate),row)).r;
 float join=stripProfile(seam.x,.046,texel.x)+stripProfile(seam.y,.034,texel.y);
 float lip=stripProfile(seam.y-.034,.037,texel.y)+.632*stripProfile(seam.x+.048,.032,texel.x);
 float rivets=stripProfile(abs(seam.y)-.069,.035,texel.y)*(.224+.78*pow(max(.0,paint.b),2.));
 rivets+=stripProfile(abs(seam.x)-.056,.041,texel.x)*(.31+.71*surface.y);
 float stroke=grain(p.xy*vec2(4.188,.657)).b;
 float height=w.y-seaLevel;
 float damp=exp(-.218*max(-.2,height));
 float facing=1.-abs(dot(N,V));
 float rim=pow(max(0.,facing),3.);
 vec3 reflection=reflect(-V,N);
 // Long plate-edge buckles distort the reflection. Use grain at a
 // second scale for beads that catch the much tighter specular peak.
 vec3 b=normalize(N+vec3(.016*(relief.r-.5)+.032*(paint.r-.5),.022*(relief.g-.5)+.044*(run.y-.5),.012*(panel-.5)));
 vec3 R=reflect(-V,b);
 float streak=.53*run.r+.204*paint.b+.268*relief.z;
 float flake=.28*surface.r+.38*paint.g+.38*relief.w;
 float rough=.447+.441*panel+.283*streak+.154*flake;
 vec3 body=vec3(.031,.037,.048)*rough;
 float silver=exp(-64.*abs(R.y-.02))*smoothstep(.35,.89,abs(R.z));
 float sky=pow(clamp(R.y+.368,0.,1.),2.);
 body+=vec3(.116,.171,.23)*(rim*.634+sky*.142+silver*.17);
 body+=vec3(.018,.020,.032)*smoothstep(.237,.873,flake);
 // A trail of pale water along the shoulder is brightest where the
 // reflected direction crosses the breaking crest. Interpolate to
 // this ray from the broad specular lobe of the surrounding wet film.
 vec3 lobes=mix(reflection,R,.314);
 float nx=(lobes.x+.167)*28.86,ny=(lobes.y+.53)*21.73;
 float spot=exp(-nx*nx-ny*ny);
 float spark=exp(-3.72*nx*nx-1.71*ny*ny);
 float narrow=smoothstep(.06,.61,p.x/135.)*smoothstep(.14,.61,abs(R.z));
 float pattern=.831*pow(max(.0,streak),2.)+.97*pow(max(.0,flake),2.);
 float wetDips=1.31*stripProfile(seam.y,.091,texel.y)+.26*stripProfile(seam.x,.083,texel.x);
 vec3 reflected=vec3(.459,.467,.509)*narrow*(.37*spot+1.19*spark)*damp*(.243+.954*pattern+.694*wetDips);
 reflected+=vec3(.127,.149,.179)*damp*(.137+.34*pattern+.51*rim)*(.43+abs(R.z)*.23);
 body+=reflected*(.712+.583*stroke);
 float strake=exp(-5.17*abs(p.x-134.14+.61*(1.-smoothstep(10.,24.,p.y))));
 float stem=smoothstep(126.,134.,p.x)*(.326+.673*streak);
 body+=vec3(.116,.121,.147)*(strake+stem*(.073+1.79*rim+lip*.334));
 body+=vec3(.028,.031,.041)*smoothstep(19.51,22.34,p.y-3.96*pow(max(0.,p.x/134.55),2.65))*(.14+.73*streak);
 body*=1.-.611*join;
 body+=vec3(.058,.067,.082)*lip*(.624+.53*run.r);
 body+=vec3(.128,.135,.156)*rivets*(.844*flake+.99*spot);
 // Porthole rims cast a fine shadow. The nearest lamps make soft
 // amber pools and much smaller pinpoints on the damp finish.
 vec3 light=texture2D(lampField,vec2(p.x/270.+.5,(p.y-9.)/16.)).rgb;
 float bevel=pow(max(.0,.088+.45*relief.z+.56*paint.g+.15*run.y),5.);
 float tail=light.g*(.064+.162*bevel);
 body+=vec3(.356,.171,.079)*powerOn*(light.r*(.263+.44*bevel)+tail);
 body*=1.-.41*light.b;
 return body;
}
`

export const revealGlass=`
vec3 projectedPane(vec2 coords,vec2 rel,vec3 image,float id,bool nav,bool promenade){
 // Project the ray through a rectangular recess onto the lining, sill
 // or back wall of the bay. This moves behind the fixed glazing bars.
 vec2 v=clamp(rel,vec2(-3.8),vec2(3.8));
 vec2 s=coords-.494*v;
 float recess=1.-smoothstep(.83,1.071,max(abs(s.x),abs(s.y)));
 float transom=smoothstep(.77,.996,abs(s.y-.034));
 vec3 wall=vec3(.624,.349,.173)*(.56+.81*transom);
 vec2 reflection=.58*coords+.37*rel;
 vec3 iridescence=grain(14.*coords+11.13*id).rgb;
 float mark=grain(vec2(63.1,3.1)*coords+.313*iridescence.xy).r;
 float channel=.657+.41*max(0.,coords.y)+.37*mark;
 float variation=fract(.1147*id+.143);
 vec2 uv=vec2(p.z+2.76*rel.x,p.y-.712*rel.y);
 if(nav){
   float y=p.y-28.341;
   float arch=exp(-12.87*abs(fract(uv.x*.504)-.5));
   float lap=1.-smoothstep(.012,.047,abs(fract(.434*uv.y)-.5));
   vec3 interior=vec3(.969,.654,.312)*(.761+.261*variation);
   float shadow=.519+.412*smoothstep(1.25,1.75,y)+.183*coords.y;
   float waver=.098*mark+.134*iridescence.y;
   float fixture=exp(-4.73*abs(fract(.395*uv.x)-.5)-2.31*abs(y-2.229));
   interior*=waver+shadow-.671*arch-.33*lap;
   interior+=vec3(1.33,1.41,1.22)*fixture;
   image=mix(interior,image,.14);
 }else if(promenade){
   float post=1.-smoothstep(.034,.082,abs(fract(.817*uv.x)-.5));
   float ceiling=smoothstep(.344,.947,coords.y-.461*rel.y);
   float lining=1.-smoothstep(.03,.08,abs(fract(uv.y*.742)-.5));
   image*=1.-.395*post-.19*lining;
   image=mix(image,vec3(.841,.476,.246),.294*ceiling);
 }
 float scatter=.116+.34*clamp(length(reflection),.0,1.);
 image=mix(wall*channel,image,.16+.84*recess);
 float gleam=pow(max(0.,.6*iridescence.r+.354*mark+.274*iridescence.b),6.);
 image+=vec3(.126,.218,.274)*scatter*(.35+gleam);
 return clamp(image,vec3(.011),vec3(2.));
}
`
