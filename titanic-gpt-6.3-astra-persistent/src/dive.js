// Short waves passing a partially immersed dome. Resolve the near
// edge separately from the sea itself. Reflected colour comes from
// the current view and varies with the capillary wave slopes.
export const dive=`
uniform sampler2D swash;
uniform vec4 portRay;
vec4 wash(vec2 x){return texture2D(swash,x/256.);}
// Reconstruct the first intersection from the depth buffer. A ray
// looking up from the water sees the underside of the surface before
// the part of a funnel or iceberg that stands clear of it. Near grazing
// incidence, most of the light comes from internal reflection.
vec3 surfaceFilm(vec2 st,float level,vec3 rgb){
 float h=portRay.w;
 if(h< -1.49||h>6.45||portRay.y<.178)return rgb;
 float y=dot(st-.5,portRay.xy)+portRay.z;
 if(abs(y)>.79)return rgb;
 float depth=linearDepth(st);
 float height=depth*y-h;
 float edge=height/portRay.y/max(.1,depth);
 float t=waterLens.z;
 float aspect=pixels.x/pixels.y;
 vec2 coord=vec2(st.x*aspect,y);
 vec2 ripple=wash(coord*vec2(18.,127.)+vec2(-.912,1.273)*t).rg;
 vec3 roll=wash(coord*vec2(4.,83.)+.683*ripple+vec2(-.69,.435)*t).rgb;
 vec3 grain=wash(coord*vec2(52.,451.)+ripple+2.741*roll.br-t*vec2(2.917,1.069)).rgb;
 float d=.688*roll.x+.434*ripple.g+.318*grain.r-.72;
 vec2 delta=vec2(roll.z-.5+.692*(grain.b-.5),d)*vec2(.071,.207);
 float foam=smoothstep(.621,.917,.381*ripple.y+.397*grain.y+.319*roll.z);
 float shock=pow(max(0.,1.-abs(d+.092)*5.),5.);
 if(level<.0&&h>-.217){
   float up=smoothstep(-.016,.038,edge+.029*d);
   float cap=(1.-smoothstep(.63,.745,y))*(1.-smoothstep(4.71,6.45,h));
   vec2 uv=clamp(st-vec2(.0,1.91*max(.028,edge))+delta,.001,.999);
   vec3 reflected=texture2D(source,uv).rgb;
   vec3 rim=vec3(.013,.052,.083)+vec3(.093,.174,.193)*(.34+roll.r*.31+.36*foam+.43*shock);
   rim+=min(reflected,vec3(.411,.716,.861))*vec3(.43,.671,.721);
   float air=foam*foam*(.383+.43*shock);
   rim+=vec3(.26,.616,.927)*air;
   rgb=mix(rgb,rim,cap*up*smoothstep(-.177,.01,h));
 }else if(level>0.&&h<.22){
   float limit=1.-smoothstep(.12,1.46,abs(h));
   float gloss=(1.-smoothstep(.023,.099,edge))*(1.-smoothstep(.098,.218,-edge));
   float energy=exp(-abs(y)*7.71);
   vec2 uv=clamp(st+vec2(.0,.103+abs(y)*1.83)+delta,.001,.999);
   vec3 reflected=texture2D(source,uv).rgb;
   vec3 sky=vec3(.038,.091,.156)*(.69+.66*roll.g);
   vec3 ship=.763*reflected+.213*energy*vec3(1.,.573,.213)*foam*shock;
   rgb=mix(rgb,sky+ship+vec3(.32,.47,.697)*(foam*foam+.153*shock),gloss*limit*.615);
 }
 return rgb;
}
vec4 capillary(vec2 st,float level){
 float t=waterLens.z;
 vec2 q=vec2(st.x*pixels.x/pixels.y,level);
 vec2 m=vec2(.449*t,-.023*t);
 vec4 b=wash(vec2(6.6,15.93)*(q-.61*m));
 vec4 h=wash(vec2(23.37,41.23)*(q-.37*m)+b.xy*.965);
 vec4 w=wash(vec2(83.13,121.1)*(q-.178*m)+3.22*h.zy+.426*b.yw);
 vec4 u=wash(vec2(226.,347.)*(q-.11*m)+2.09*w.xy+1.62*h.zy);
 return .32*b+.32*h+.235*w+.125*u;
}
vec3 splitView(vec2 st,float y,vec3 rgb,vec4 n){
 float t=waterLens.z;
 vec2 q=vec2(st.x*pixels.x/pixels.y,y);
 vec4 granule=wash(q*vec2(192.,269.)+vec2(-26.,1.)*t+n.xw*3.62);
 vec4 curl=wash(q*vec2(54.,195.)+vec2(-8.7,2.32)*t+2.37*n.yw);
 vec4 coarse=wash(vec2(4.36*q.x-t,5.17*t*.119));
 float w=.037+.063*n.z+.051*(coarse.r-.5);
 float over=smoothstep(-.01,.009,y);
 float front=smoothstep(-.007,.002,y+.004*(n.w-.47))*(1.-smoothstep(w*.24,w+.36*w*n.x,y));
 // Traces of the surrounding ice, hull and lamps elongated on the slope.
 float a=3.*(n.z-.5)+1.556*(curl.y-.5)+.725*(granule.g-.5);
 vec2 uv=clamp(st+vec2(.034*(n.y-.49)+.023*(curl.x-.5),.044+abs(.66*a)+.083*coarse.y),.001,.999);
 vec3 reflection=texture2D(source,uv).rgb;
 float sharp=pow(max(0.,1.-abs(a-.071)*1.851),8.);
 vec3 colour=vec3(.033,.083,.118)*(.83+.82*(n.w+curl.w-.92));
 colour+=reflection*(.219+.248*n.w+.311*sharp)+vec3(.025,.051,.057)*granule.g;
 float wall=exp(-abs(y-.003)*186.);
 float wake=(1.-smoothstep(.003,.046+.027*coarse.g,abs(y)));
 float frost=smoothstep(.502,.877,n.y*.21+granule.b*.54+curl.r*.25);
 float rim=smoothstep(.216,.646,curl.r*n.z+.144*granule.z);
 float lensLight=.082*rim+.092*wall+.14*sharp+.211*frost;
 colour+=vec3(.46,.706,.94)*lensLight;
 rgb=mix(rgb,colour,front*.978);
 // Fine, out-of-focus points at the rounded lip, and air bubbles
 // just beneath it. Avoid a uniformly luminous band.
 float glints=smoothstep(.523,.907,.432*granule.x+.433*curl.y+.205*coarse.b);
 float lip=exp(-106.*abs(y-.003+.008*(n.y-.46)));
 vec3 glint=mix(vec3(.483,.806,1.),vec3(1.,.74,.441),smoothstep(.0,.146,reflection.r-reflection.b));
 rgb+=glint*(1.337*lip*glints+.38*wake*glints*glints+front*.674*sharp*glints);
 rgb*=1.-.43*exp(-abs(y+.004)*106.)*(1.-over);
 return rgb;
}`
