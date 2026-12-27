import {instrumentLight} from './gloss.js'
export const interiorVertex=`
attribute vec4 tint;
attribute vec4 packedFrame;
uniform sampler2D roomTable,fittingsMotion;
attribute vec4 mobility;
uniform float slip[4];
uniform float turn,slope,tick,speed,generatorTime;
uniform vec2 clockHands;
uniform float flood[16];
float sheer(float x){
 return x>=0.?3.96*pow(abs(x)/134.55,2.65):1.53*pow(abs(x)/134.55,2.5);
}
varying vec4 c;
varying vec3 p,w,n;
varying vec4 dims;
varying vec4 profile;
varying vec4 reading;
void main(){
 p=position;
 c=tint;
 int room=int(packedFrame.w+.5);
 vec4 space=texelFetch(roomTable,ivec2(0,room),0);
 vec4 fittings=texelFetch(roomTable,ivec2(1,room),0);
 vec3 surface=(packedFrame.xyz-127.)/127.;
 if(tint.a>19.5&&tint.a<20.5){
   float ripple=.0047*sin(p.x*6.51+p.z*8.73+tick*1.75)+.0035*sin(p.z*17.49-tick*1.83);
   float height=min(.586,.738-6.73*abs(slope-.0156));
   p.y=space.y+height+(p.x-space.x)*slope+ripple;
   surface=normalize(vec3(-slope,1.,0.));
 }
 if(mobility.z>14.5){
    ivec2 id=ivec2(mobility.x*3.,mobility.y);
    vec4 pivot=texelFetch(fittingsMotion,id,0);
    vec4 motion=texelFetch(fittingsMotion,id+ivec2(1,0),0);
    vec3 rel=p-pivot.xyz;
    if(tint.a==2.)c.rgb*=mix(.16,1.,texelFetch(fittingsMotion,id+ivec2(2,0),0).z);
    if(mobility.z>15.5){
      vec2 liquid=texelFetch(fittingsMotion,id+ivec2(2,0),0).xy;
      rel.y+=rel.x*liquid.x;
      surface=normalize(vec3(-liquid.x,1.,0.));
      rel*=1.-liquid.y;
    }
    vec2 cs=vec2(cos(pivot.w),sin(pivot.w));
    mat2 pitch=mat2(cs.x,cs.y,-cs.y,cs.x);
    vec2 side=vec2(cos(motion.w),sin(motion.w));
    mat2 heel=mat2(side.x,side.y,-side.y,side.x);
    rel.xy=pitch*rel.xy;rel.yz=heel*rel.yz;
    surface.xy=pitch*surface.xy;surface.yz=heel*surface.yz;
    p=pivot.xyz+motion.xyz+rel;
 }else if(mobility.z>13.5){
    float a=turn*14.97;
    vec2 shaft=vec2(space.y+1.82,-.492);
    mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.yz=shaft+spin*(p.yz-shaft);
    surface.yz=spin*surface.yz;
 }else if(mobility.z>12.5){
    float a=generatorTime*34.03392041+mobility.x*1.317;
    vec2 shaft=vec2(space.x+(mobility.x-1.5)*(2.*space.z-.971)*.25,space.y+2.103);
    mat2 rotate=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.xy=shaft+rotate*(p.xy-shaft);
    surface.xy=rotate*surface.xy;
 }else if(mobility.z>11.5){
    // Direct-coupled rotor and centre screw use the same phase.
    float a=turn*14.97;
    vec2 shaft=vec2(space.y+3.28,-3.214);
    mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.yz=shaft+spin*(p.yz-shaft);
    surface.yz=spin*surface.yz;
 }else if(mobility.z>9.5&&mobility.z<10.5){
    // The two bridge pointers follow the engine slowdown. Their
    // angular pitch is the same as the lettering on the actual dial.
    float a=1.713595993*smoothstep(.721,.944,speed);
    mat2 spin=mat2(cos(a),-sin(a),sin(a),cos(a));
    float x=space.x+(mobility.x<.5?-1.272:1.272);
    vec2 pin=vec2(x,28.21+.18*sheer(x)+1.201);
    p.xy=pin+spin*(p.xy-pin);
    surface.xy=spin*surface.xy;
 }else if(mobility.z>8.5){
    float a=mobility.x>.5?clockHands.y:clockHands.x;
    mat2 spin=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec2 centre=space.xy+vec2(.0,2.871);
    if(mobility.z>10.5){
      float x=space.x+1.202;
      centre=vec2(x,28.21+.18*sheer(x)+1.798);
    }
    p.xy=centre+spin*(p.xy-centre);
    surface.xy=spin*surface.xy;
 }else if(mobility.z>7.5){
    // Boxhall described bags floating below the G deck post office.
    // The tied neck must stay below the deckhead. Use the sample at
    // the bag centre to move each bag rigidly.
    float x=space.x+(mobility.x-128.)*.1;
    float high=flood[3]+slope*x-6.43-sheer(x);
    float lift=clamp(high-.647,.0,1.025);
    p.y+=lift;
    p.z+=.057*sin(x*4.8+.64*tick)*lift;
 }else if(mobility.z>4.5){
    // Coupled slider-crank. One turn of each wing propeller is one
    // crankshaft revolution. The connecting rod has constant length.
    float a=turn*7.84+mobility.x*1.57079633;
    mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 shaft=vec2(space.y+2.01,-3.714);
    vec2 crank=vec2(.839,.0);
    vec2 pin=shaft+spin*crank;
    vec2 wrist=vec2(pin.x+sqrt(2.56*2.56-pow(abs(pin.y-shaft.y),2.)),shaft.y);
    if(mobility.z<5.5){
      p.yz=shaft+spin*(p.yz-shaft);
      surface.yz=spin*surface.yz;
    }else if(mobility.z<6.5){
      vec2 axis=(wrist-pin)/2.56;
      mat2 joint=mat2(axis.x,axis.y,-axis.y,axis.x);
      p.yz=pin+joint*(p.yz-shaft-crank);
      surface.yz=joint*surface.yz;
    }else{
      p.y+=wrist.x-shaft.x-2.56;
    }
 }else if(mobility.z>.5){
    float dist=clamp(slip[int(mobility.z-.9)],-mobility.x/64.,mobility.y/64.);
    p.y+=(sheer(p.x+dist)-sheer(p.x))*.01*mobility.w;
    p.x+=dist;
 }
 w=(modelMatrix*vec4(p,1.)).xyz;
 n=mat3(modelMatrix)*surface;
 dims=space;profile=fittings;
 reading=texelFetch(roomTable,ivec2(2,room),0);
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`
export const interiorFunctions=`
varying vec4 dims;
varying vec4 profile;
varying vec4 reading;
uniform sampler2D lampDepth;
uniform vec4 lamps,shadedCabin;
float shadow(vec3 normal,float offset){
 if(shadedCabin.w<.001||abs(dims.x-shadedCabin.x)>.04||abs(dims.y-shadedCabin.y)>.04)return 1.;
 float tile=floor((p.x-offset-lamps.x)/lamps.w+.5)+1.;
 float distance=lamps.y-p.y;
 if(tile<0.||tile>2.||distance<.15)return 1.;
 vec2 st=vec2(offset,lamps.z-p.z)/(2.*shadedCabin.z*distance)+.5;
 float inset=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
 if(inset<.001)return 1.;
 vec2 uv=vec2((tile+st.x)/3.,st.y);
 float blocker=texture2D(lampDepth,uv).r;
 float penumbra=.00166+.013*clamp((distance-blocker)/max(.4,blocker),.0,1.);
 vec2 slope=vec2(normal.x,-normal.z)/(abs(normal.y)>.24?normal.y:1.);
 float s=0.;
 vec2 direction=vec2(.613,.79);
 for(int i=0;i<13;i++){
   vec2 delta=penumbra*sqrt((float(i)+.2)/13.)*direction;
   float z=texture2D(lampDepth,uv+vec2(delta.x/3.,delta.y)).r;
   float receiver=distance*(1.+dot(slope,delta)*2.*shadedCabin.z);
   s+=step(.0001,z)*step(z+.002+.002*distance,receiver);
   direction=mat2(-.737369,.67549,-.67549,-.737369)*direction;
 }
 return 1.-.824*shadedCabin.w*smoothstep(0.,.144,inset)*s/13.;
}
float timber(vec2 q){
 float burl=grain(q*vec2(5.,3.)).x;
 float streak=grain(q*vec2(48.,1.7)+burl*1.6).x;
 return .73+.16*burl+.19*streak+.08*grain(q*vec2(189.,6.1)+streak*3.).x;
}
vec3 fittingsLight(vec3 N,vec3 V,vec3 rgb,vec2 uv,float kind,float linePower){
 float x=p.x-dims.x,y=p.y-dims.y,z=-p.z;
 float halfW=dims.z,deep=dims.w;
 float h=profile.x,spacing=profile.y,utility=profile.z,style=profile.w;
 // Centre the row on the actual pendant positions, including rows with
 // an even number of lamps. Rotate the dominant light with the deck.
 float row=mod(floor(halfW*2./spacing+.5),2.);
 float cx=mod(x+.5*row*spacing,spacing)-spacing*.5;
 float margin=min(halfW-abs(x),deep-z);
 vec3 l=vec3(-cx,h-.36-y,z-min(deep*.48,2.16));
 float distance2=dot(l,l);
 l.xy=mat2(1.,-slope,slope,1.)*l.xy*inversesqrt(1.+slope*slope);
 vec3 L=normalize(l);
 vec3 bounce=normalize(vec3(-.3,-.62,.78));
 vec3 refl=reflect(-V,N);
 float incidence=max(0.,dot(N,L));
 float shade=shadow(N,cx);
 float edge=pow(max(.0,1.-dot(N,V)),3.);
 float freckle=grain(uv*47.3).r;
 float powerLight=linePower*(.94+.06*sin(style*1.74));
 vec3 colour=rgb;
 float spec=.032;
 float close=1.-smoothstep(1.65,7.15,distance(w,cameraPosition));
 float polish=18.;
 float mirrorStrength=.0;
 if(kind>6.5&&kind<7.5){
   colour*=.72;
   spec=1.1;polish=78.;mirrorStrength=.47;
 }else if(kind>7.5&&kind<8.5){
   colour*=timber(uv);spec=.23;polish=32.;mirrorStrength=.09;
 }else if(kind>8.5&&kind<9.5){
   vec2 q=vec2((p.x+p.z)*.707,(p.z-p.x)*.707);
   colour*=boards(q);
   spec=.32;polish=19.;mirrorStrength=.12;
 }else if(kind>9.5&&kind<10.5){
   colour*=.91+.166*grain(uv*173.).b;
   colour+=rgb*edge*.17;spec=.009;
 }else if(kind>10.5&&kind<11.5){
   colour*=.82+.21*grain(uv*13.).y;
   spec=.71;polish=28.;mirrorStrength=.26;
 }else if(kind>11.5&&kind<12.5){
   vec2 q=uv*6.3;
   colour*=.93+.16*grain(floor(q)).g-.47*max(seam(q.x,.016),seam(q.y,.016));
   spec=.47;polish=43.;mirrorStrength=.18;
 }else if(kind>12.5&&kind<13.5){
   spec=.96;polish=97.;mirrorStrength=.245;
   colour*=1.+.215*close;
 }else if(kind>13.5&&kind<14.5){
   spec=.69;polish=37.;mirrorStrength=.29;
 }else if(kind>14.5&&kind<15.5){
   vec2 q=uv*vec2(7.5,5.);
   float dot1=smoothstep(.14,.06,length(fract(q)-.5));
   float diamond=1.-smoothstep(.025,.062,abs(dot(abs(fract(q)-.5),vec2(1.))-.497));
   colour*=1.-.17*dot1-.09*diamond;
 }else if(kind>15.5&&kind<16.5){
   colour*=.19;mirrorStrength=.82;spec=.078;polish=100.;
 }else if(kind>16.5&&kind<17.5){
   colour*=.72+.47*freckle;spec=.15;polish=30.;
 }else if(kind>17.5&&kind<18.5){
   vec2 q=vec2(p.x,p.z)*3.4;
   vec2 a=fract(q)-.5;
   float r=length(a);
   float flower=.11*cos(atan(a.y,a.x)*8.)+.24;
   float pattern=(1.-smoothstep(.005,.041,abs(r-flower)))+.61*(1.-smoothstep(.0,.035,abs(r-.161)));
   float dot1=1.-smoothstep(.038,.07,r);
   colour=mix(colour,vec3(.753,.538,.294),.392*pattern+.313*dot1)*(.81+.29*freckle);
   colour*=.91+.12*abs(sin(q.x*2.87)*sin(q.y*3.08));
 }else if(kind>18.5&&kind<19.5){
   vec2 q=vec2(p.x+p.z,p.x-p.z)*3.1;
   float diamond=mod(floor(q.x)+floor(q.y),2.);
   float rim=max(seam(q.x,.016),seam(q.y,.016));
   vec2 m=abs(fract(q)-.5);
   colour=mix(colour,vec3(.23,.18,.134),.43*diamond+.34*rim+.24*step(.74,m.x+m.y));
   if(style>2.5){
     vec2 tile=vec2(abs(x),p.z)*9.2;
     float line=max(seam(tile.x,.016),seam(tile.y,.016));
     vec2 diamond=abs(fract(tile*.3333)-.5);
     float ink=1.-smoothstep(.069,.151,diamond.x+diamond.y);
     float rim=abs(abs(x)-1.64);
     float border=1.-smoothstep(.0,.018,min(abs(rim-.096),abs(rim-.144)));
     colour=mix(vec3(.872,.763,.591),vec3(.132,.111,.097),clamp(line*.23+ink+border,0.,1.));
   }
   spec=.38;polish=38.;
 }else if(kind>19.5&&kind<20.5){
   vec2 rip=grain(p.xz*vec2(3.7,5.)+vec2(tick*.35,tick*.28)).xz-.5;
   vec2 small=grain(p.xz*vec2(11.7,23.)+rip*.752-vec2(tick*.51,tick*.4)).xy-.5;
   vec2 perturb=rip*.135+small*.056;
   N=normalize(N+vec3(perturb.x,0.,perturb.y));
   refl=reflect(-V,N);
   edge=pow(1.-clamp(dot(V,N),0.,1.),3.);
   vec2 floorUV=(p.xz+.225*V.xz+perturb*.385)*6.3;
   float seamGrid=max(seam(floorUV.x,.026),seam(floorUV.y,.026));
   float caustic=pow(1.-abs(rip.x+rip.y*.772+small.x*.394),11.);
   colour*=.61-.131*seamGrid+.187*rip.y+.174*caustic;
   colour+=vec3(.05,.061,.016)*caustic;
   spec=.376;polish=147.;mirrorStrength=.64;
 }else if(kind>20.5&&kind<21.5){
   spec=.22;polish=94.;mirrorStrength=.34;colour*=.24;
 }else if(kind>22.5&&kind<23.5){
   colour*=.24;
   spec=1.66;polish=94.;mirrorStrength=.94;
 }else if(kind>23.5&&kind<24.5){
   colour*=.31;
   spec=1.84;polish=90.;mirrorStrength=.85;
 }else if(kind>24.5&&kind<25.5){
   colour*=.53;spec=1.3;polish=84.;mirrorStrength=.31;
 }else if(kind>25.5&&kind<26.5){
   vec2 thread=uv*vec2(1130.,997.);
   float fy=max(fwidth(thread.x),fwidth(thread.y));
   vec2 warp=sin(6.283185*thread);
   vec2 ornament=uv*vec2(65.,69.);
   float motif=cos(ornament.x+sin(ornament.y)*2.)*sin(ornament.y+cos(ornament.x)*3.);
   colour*=(.935+.04*motif+.044*grain(uv*941.).b+.036*grain(uv*166.).x);
   colour*=1.+(1.-smoothstep(.2,.95,fy))*.048*warp.x*warp.y;
   spec=.043;polish=12.;
 }else if(kind>27.5&&kind<28.5){
   vec2 q=uv*vec2(104.,165.);
   float weave=sin(q.x*3.14159)*sin(q.y*3.14159);
   float caning=sin(6.283185*q.y+weave*.788);
   float scale=1.-smoothstep(.23,1.26,length(fwidth(q)));
   colour*=.94+.048*freckle+scale*(.138*weave+.118*caning);
   spec=.14;polish=24.;
 }else if(kind>28.5&&kind<29.5){
   vec2 q=uv*vec2(61.,87.);
   float diamond=abs(sin(q.y)-cos(.64*q.x));
   float petal=sin(q.x*1.23+sin(q.y))*.5+.5;
   float design=.81*smoothstep(.16,.04,diamond)*petal+.27*smoothstep(.44,.876,petal);
   colour=mix(colour,vec3(.858,.639,.339),.29*design)*(.83+.22*freckle+.11*edge);
   spec=.063;polish=19.;
 }else if(kind>29.5&&kind<30.5){
   float hide=grain(uv*192.).b;
   colour*=.794+.225*hide+.117*grain(uv*24.).b;
   spec=.32;polish=23.;mirrorStrength=.16;
 }else if(kind>30.5&&kind<31.5){
   float vein=grain(uv*2.58).g+.243*grain(uv*11.37).r;
   float m=abs(sin(uv.x*10.84+uv.y*8.78+vein*6.87));
   colour*=.842+.192*vein-.312*pow(1.-m,6.);
   spec=.39;polish=41.;mirrorStrength=.09;
 }else if(kind>31.5&&kind<32.5){
   vec2 wood=uv*vec2(5.23,.971);
   float planking=grain(vec2(floor(wood.x),floor(p.y*.74))).x;
   float worn=grain(vec2(uv.x*9.34,uv.y*12.869)).r;
   colour*=timber(uv*1.01)*(.891+.21*planking+.097*worn-.546*seam(wood.x,.016));
   spec=.077;polish=17.;
 }else if(kind>36.5){
   spec=.0;
 }else if(kind>34.5){
   // Checked pillow ticking and a softer, mottled wool weave.
   vec2 cloth=vec2(p.x+.57*p.y,p.z+p.y);
   float pile=.77+.245*grain(cloth*317.).g+.19*grain(cloth*85.).b;
   if(kind<35.5){
     vec2 q=cloth*34.5+.16*grain(cloth*4.8).rg;
     vec2 aa=max(fwidth(q),vec2(.003));
     vec2 bar=mix(vec2(.5),smoothstep(0.-aa,aa,fract(q+.25)-.26)*
         (1.-smoothstep(.72-aa,.72+aa,fract(q+.25))),1.-smoothstep(.24,.94,aa));
     colour=mix(colour,vec3(.145,.162,.184),.16*bar.x*bar.y+.42*(bar.x+bar.y));
   }
   colour*=pile+.143*edge;
   spec=.009;
 }else if(kind>32.5){
   // The mill scale on plate steel catches bands of glancing light.
   vec2 scars=grain(uv*vec2(57.3,10.1)).xz;
   float pit=grain(uv*146.2).g;
   float wear=grain(uv*4.91+.21*scars).b;
   refl=reflect(-V,normalize(N+.105*vec3(scars-.5,pit-.5)));
   colour*=.661+.146*wear+.148*scars.r+.176*pit;
   colour+=vec3(.107,.046,.008)*smoothstep(.66,.85,wear*scars.x);
   spec=.431+pit*.723;polish=32.;mirrorStrength=.106+.24*pit;
   if(kind>33.5){
     float seamY=mod(uv.y+.41,1.76)-.88;
     vec2 d=vec2(mod(uv.x+.108,.216)-.108,abs(seamY)-.064);
     float b=length(d);
     float rad=.024;
     float dotEdge=max(fwidth(b),.0001);
     float head=(1.-smoothstep(rad,rad+dotEdge*.7,b))*(1.-smoothstep(.021,.084,dotEdge));
     float rim=1.-smoothstep(.007,.017+dotEdge,abs(seamY));
     vec3 highlight=vec3(.37,.302,.209)*smoothstep(-.009,.024,d.y-d.x*.62);
     colour=mix(colour*(1.-.59*rim),vec3(.068,.052,.04)+highlight,head);
   }
 }

 float baseShade=min(abs(y),abs(h-y));
 float occl=(.62+.38*smoothstep(0.,.38,baseShade+abs(N.y)*2.))*(.63+.37*smoothstep(-.03,.51,margin+max(abs(N.x),abs(N.z))*.4));
 float atWindow=pow(max(0.,dot(N,normalize(vec3(-.25,.23,-.92)))),2.);
 float lamp=(.165+incidence*.86)/(1.+distance2*(utility>.85?.218:.61));
 float reflected=pow(max(.0,dot(refl,L)),polish);
 float sheen=spec*(.25+2.28*lamp)*reflected*shade;
 vec3 warm=mix(vec3(1.,.78,.547),vec3(.905,.861,.754),utility*.48);
 vec3 direct=warm*lamp*(utility>.86?2.64:1.88)*shade;
 float albedo=.051+max(.0,dot(N,bounce))*.086;
 vec3 fill=mix(vec3(.292,.188,.117),vec3(.20,.203,.231),utility*.77);
 vec3 skyLight=vec3(.16,.245,.355)*(.28+.72*max(0.,N.z))*(.52+.48*smoothstep(0.,1.9,deep-z));
 vec3 full=fill*(.83+.34*max(0.,N.y)+.26*max(0.,N.z))+direct+albedo*vec3(1.,.57,.28);
 full+=vec3(.095,.155,.239)*atWindow;
 float sconces=exp(-1.7*pow(abs(y-h*.65),2.)-1.36*cx*cx-1.25*abs(deep-z));
 if(reading.w>0.){
   // Small shaded bulbs illuminate the dressing tables and picture rails.
   // The cloth throws the brightest light down on the marble.
   vec3 delta=reading.xyz-vec3(x,y,p.z);
   float r2=dot(delta,delta);
   vec3 bulb=delta*inversesqrt(.016+r2);
   float cone=.473+.297*bulb.y+.315*abs(bulb.y);
   float lit=reading.w*cone/(1.+3.37*r2);
   vec3 straw=vec3(1.,.717,.394);
   full*=vec3(.914,.969,1.045);
   full+=straw*lit*(.871+1.942*max(.0,dot(N,bulb)));
   sheen+=spec*lit*2.87*pow(max(.0,dot(refl,bulb)),polish*.56);
 }else full+=warm*(1.-utility*.72)*.825*sconces;
 float bulbs=exp(-.98*distance2);
 full+=warm*bulbs*.21*shade;
 // Light on the ceiling from the glass shade.
 full+=warm*max(0.,-N.y)*exp(-1.32*abs(h-y)-.052*distance2)*.181;
 if(utility>.86){
   // The engine galleries and furnace walkway have a second row of
   // shaded work lights. Use the positions of their actual cages.
   float work=style>2.4?h-.488:style<.5?h-.54:style>2.22?5.417:style>2.07?6.836:style>1.5?5.91:4.783;
   float pitch=(2.*halfW-.971)*.25;
   float lateral=style>2.4?cx:style<.5?cx:style>2.22?mod(x-.734,pitch)-pitch*.5:
      style>2.07?x-clamp(floor(x/5.45+.5),-1.,1.)*5.45:
      style>1.5?mod(x,4.73)-2.365:mod(cx,spacing)-spacing*.5;
   if(style>.5&&style<1.5&&x-lateral>halfW-.48)lateral+=.422;
   float depth=style>2.4?.513:style<.5?min(2.16,deep*.48):style>2.22?1.654:style>2.07?.996:style>1.5?.64:.142;
   vec3 source=vec3(-lateral,work-y,z-depth);
   vec3 dir=normalize(source);
   float illumination=1./(.728+dot(source,source)*.454);
   float front=clamp(.31+.81*dot(dir,N),.178,1.);
   float pool=exp(-.137*dot(source,source));
   vec3 cage=vec3(1.,.672,.354);
   full+=cage*front*illumination*(style>.5?2.47:.786);
   full+=cage*pool*.17;
   full+=vec3(.088,.114,.153)*(.41+max(.0,N.z)*.59);
   sheen+=spec*pow(max(.0,dot(dir,refl)),23.)*illumination*2.;
   if(style>1.5){
     // Swing a reflection across a moving crank web or a turning
     // blade packet while the shadowed back wall stays in shade.
     float low=1.-smoothstep(3.85,7.85,y);
     float shaftLight=pow(max(0.,dot(refl,normalize(vec3(-.53,.48,.615)))),12.);
     float strip=pow(max(0.,dot(refl,normalize(vec3(.26,.89,-.52)))),9.);
     full+=vec3(.56,.437,.312)*low*(.143+.84*max(.0,dot(N,dir)));
     sheen+=spec*(.39*strip+.641*shaftLight)*low;
   }
   if(style>.5&&style<1.5){
     float furnace=exp(-.681*(y-2.22)*(y-2.22)-.238*cx*cx);
     full+=vec3(1.,.254,.023)*furnace*.662;
   }
 }
 if(style>3.5){
   vec3 d=vec3(p.x-39.2,y,z);
   vec3 baseLamp=vec3(1.46-abs(d.x),1.391-d.y,1.1-d.z);
   vec3 light=vec3(2.25-abs(d.x),h-.892-d.y,5.68-d.z);
   float glow=1./(1.+dot(baseLamp,baseLamp)*.748)+.603/(1.+dot(light,light)*.486);
   full*=vec3(.835,.896,.969);
   full+=vec3(.988,.782,.489)*glow*.824;
   full*=.622+.378*smoothstep(0.,.231,min(abs(y-.5*h),.626*abs(abs(d.x)-3.486))+.17*max(.0,N.y));
   powerLight*=.894;
 }else if(style>2.5){
   // A broad bowl of opal glass, the lanterns on the newels and two
   // smaller fixtures on the landing throw separate pools of light.
   vec3 sky=vec3(-x,h-.684-y,z-3.47);
   vec3 globe=vec3(1.59-abs(x),1.412-y,z-.154);
   vec3 side=vec3(2.487-abs(x),2.94-y,z-5.33);
   float dome=(.571+max(.0,dot(N,normalize(sky))))/(1.+.16*dot(sky,sky));
   float pool=.806/(1.+1.19*dot(globe,globe))+.548/(1.+1.563*dot(side,side));
   float clock=exp(-.232*x*x-.541*(y-2.919)*(y-2.919)-.306*(z-5.21)*(z-5.21));
   full=full*vec3(.869,.893,.961)+vec3(1.,.838,.644)*(.721*dome+pool*.678+.318*clock);
   powerLight*=.917;
   if(kind>7.5&&kind<8.5){
     vec2 timberUV=uv*vec2(1.92,1.);
     colour*=vec3(.968,1.097,1.167)*(.647+.329*timber(timberUV)+.234*grain(uv*vec2(64.,4.)).g);
     mirrorStrength=.172;
     sheen+=.447*pow(max(.0,dot(refl,normalize(sky))),12.);
   }
 }
 float ledge=.34+.66*max(0.,refl.y);
 vec3 env=mix(vec3(.064,.042,.022),vec3(.758,.58,.34),smoothstep(.03,.17,refl.y));
 env+=vec3(1.,.85,.61)*pow(max(.0,1.-abs(refl.x*.85+refl.z*.37)),31.)*ledge;
 env+=vec3(.24,.349,.469)*pow(max(0.,refl.z),7.);
 if(utility>.86&&spec>.3){
   vec3 schlick=vec3(1.,.71,.395);
   float light=pow(max(0.,dot(refl,normalize(vec3(-.34,.16,1.)))),24.);
   float strip=pow(abs(sin(6.33*refl.x+refl.z*3.27-refl.y*1.69)),18.);
   env+=schlick*(.36*light+.97*strip)*(.81+.37*freckle);
 }
 if(kind>15.5&&kind<16.5||kind>20.5&&kind<21.5){
   // Reflections of the ceiling lights in the dark glazing.
   vec3 rdir=refl*vec3(1.,1.,-1.);
   float lz=max(.06,refl.z);
   vec2 room=vec2(x,y)+refl.xy*z/lz;
   float wall=mod(room.x+spacing*.5,spacing)-spacing*.5;
   vec2 halo=vec2(wall,room.y-h+.32);
   env*=.72;
   env+=warm*(1.72*exp(-44.*dot(halo,halo))+.25*exp(-.8*dot(halo,halo)))*powerLight;
 }
 if(kind>19.5&&kind<20.5){
   // Reflect the actual light row, far tiled bulkhead, rails and ports.
   vec3 d=normalize(vec3(refl.x-slope*refl.y,refl.y+slope*refl.x,refl.z));
   float lampT=(h-.28-y)/max(.045,d.y);
   float wallT=(deep-z-.12)/max(.02,-d.z);
   vec2 uv=vec2(x,p.z)+d.xz*lampT;
   vec2 lightUV=vec2(mod(uv.x,spacing)-spacing*.5,uv.y+2.16);
   float glow=exp(-6.2*dot(lightUV,lightUV))+.137*exp(-.63*dot(lightUV,lightUV));
   vec2 back=vec2(x,y)+d.xy*wallT;
   float glass=1.-smoothstep(.201,.262,length(vec2(mod(back.x+.82,1.64)-.82,back.y-1.72)));
   float column=1.-smoothstep(.043,.068,abs(mod(back.x,1.64)-.82));
   float rail=1.-smoothstep(.061,.078,abs(mod(back.y-.04,.323)-.161));
   vec3 tiles=vec3(.31,.432,.427)*(.84-.61*glass-.32*rail+.29*column);
   env=mix(tiles,vec3(.447,.322,.216),smoothstep(lampT-.27,lampT+.24,wallT))*(.44+edge*.876);
   env+=vec3(4.9,3.22,1.62)*glow;
 }
 // Glints of the room reflected in silver, the glazed china and tea.
 if(kind>22.5&&kind<25.5||kind>12.5&&kind<13.5){
   vec3 rd=refl*vec3(1.,1.,-1.);
   vec3 bent=normalize(vec3(rd.x,rd.y*.74,rd.z));
   float stripe=pow(abs(sin(6.28*bent.x+3.9*bent.z)),24.);
   float chand=pow(max(0.,dot(bent,normalize(vec3(.278,.356,.615)))),282.);
   vec3 contact=vec3(1.,.77,.495)*(.19+.17*max(-rd.y,0.));
   vec3 light=vec3(1.,.897,.69);
   env=mix(contact,vec3(.029,.024,.018),smoothstep(-.24,.01,rd.y));
   env+=light*stripe*(.45+.29*rd.y)*smoothstep(-.55,.04,rd.y);
   env+=light*chand*3.7;
   env+=vec3(.736,.833,1.)*(.44*pow(max(0.,-rd.x),7.)+.09*edge);
   if(kind>23.5&&kind<24.5)env+=.5*vec3(1.,.87,.665)*pow(abs(sin(14.*rd.x-3.5*rd.z)),12.);
   if(kind>12.5&&kind<13.5){
    full+=vec3(.34,.262,.186)*close*max(N.z*.7-N.x*.31,0.);
    float glaze=max(.0,dot(refl,normalize(vec3(.617,-.147,.771))));
    env+=vec3(1.,.85,.724)*pow(glaze,96.)*close*.964;
    env+=vec3(.64,.79,.997)*close*.379*pow(max(.0,dot(refl,normalize(vec3(-.81,.26,.51)))),44.);
    env+=light*pow(max(0.,dot(bent,normalize(vec3(-.41,.09,-.907)))),238.)*1.67;
   }
   if(kind>24.5){
    float scale=.0438;
    vec2 tea=(p.xz-vec2(17.92,-1.04))/scale;
    float edge=length(tea);
    colour*=vec3(.75,.66,.52)+edge*.73;
    float amber=exp(-34.*(tea.y+.82)*(tea.y+.82)-6.*(tea.x-.23)*(tea.x-.23));
    float lip=exp(-475.*(edge-.973)*(edge-.973));
    float glint=exp(-223.*(tea.y+.387)*(tea.y+.387)-15.*(tea.x-.474)*(tea.x-.474));
    env+=warm*(.54*amber+.164*lip+.24*glint);
   }
 }
 vec3 result=colour*(skyLight*.49+full*powerLight)*occl;
 result+=(vec3(.82,.93,1.)*mirrorStrength*edge*.28+env*mirrorStrength*mix(rgb,vec3(1.),.45)+vec3(1.,.79,.53)*sheen)*(.15+.85*powerLight);
${instrumentLight}
 float range=distance(cameraPosition,w);
 // Reserve luminance for the bulbs themselves. The eye adapts as it
 // pulls away from a lamp to take in the entire section.
 float hall=smoothstep(7.,23.,range);
 float away=smoothstep(15.,135.,range);
 // A lamp is a point source, even when a whole cabin is three pixels
 // tall. Suppress wall bounce in the corners and lift the glints on
 // the fittings so each room still has its own pool of light.
 float seed=hash1(floor(dims.x*13.6+dims.y*8.128));
 float shadeCorner=smoothstep(-.05,1.25,min(halfW-abs(x),deep-z+.57));
 float falloff=smoothstep(.013,.53,min(y,h-y));
 float bulb=1./(1.+.63*cx*cx+.55*(h-y-.43)*(h-y-.43));
 float pool=.713+.232*shadeCorner+.202*bulb+.094*falloff;
 float variation=mix(.751,1.033,seed);
 vec3 balance=mix(vec3(1.,.872,.706),vec3(.941,1.013,1.083),seed);
 if(utility>.6){
   float ceiling=1.-smoothstep(.21,.62,h-y);
   float depthLight=1.-smoothstep(2.1,6.4,z);
   pool*=.697+.159*depthLight+.064*bulb-.188*ceiling;
   if(utility>.85&&style>.5){
     // A few highlights carry the weight of the machinery. Save the
     // orange for open ash doors and the reflection off the treadplate.
     float cheek=pow(max(0.,dot(N,normalize(vec3(-.67,.284,.54)))),7.);
     float kick=pow(max(0.,dot(N,normalize(vec3(.58,-.757,.71)))),5.);
     float vent=pow(max(0.,dot(N,normalize(vec3(.26,-.14,.75)))),6.);
     float hot=style<1.5?exp(-abs(y-2.111)*1.73-abs(cx)*.611):0.;
     float rimLight=pow(max(0.,dot(N,normalize(vec3(-.51,.723,.534)))),3.);
     float gloss=kind>6.5&&kind<7.5?1.:kind>10.5&&kind<11.5?.467:.072;
     float catchLight=pow(abs(dot(refl,normalize(vec3(-.31,.893,.34)))),3.1);
     float trim=gloss*(.148+.653*rimLight+.625*catchLight)*(1.-.61*smoothstep(h-2.16,h-.74,y));
     float opening=1.-smoothstep(.24,1.02,min(halfW-abs(x),abs(h-y)));
     result*=1.-(.272+.217*opening)*hall;
     result+=powerLight*(vec3(.326,.206,.122)*cheek+vec3(.105,.122,.145)*kick+
        vec3(.348,.091,.012)*hot*vent+vec3(.741,.453,.231)*trim)*hall*depthLight;
     pool*=1.025+.13*smoothstep(4.14,7.,y)-.19*smoothstep(h-1.746,h-.28,y);
     balance=vec3(1.088,.994,.836);
     variation=.966;
   }
 }else if(style>2.5){
   pool=style>3.5?.767:.783;variation=1.;balance=vec3(.954,1.017,1.097);
 }else if(halfW>6.){
   variation=.921;
   pool*=.943;
 }
 result*=mix(vec3(1.),balance*pool*variation,away);
 result*=mix(.92,1.372,smoothstep(12.,204.,range))*(.974+.052*freckle);
 result=mix(result,result*.72,vec3(smoothstep(.76,1.6,result.r)*.76));
 return result;
}`
