import {enamel,revealGlass} from './enamel.js'
import {onDeckLight} from './decklight.js'
import {waterline} from './interface.js'
import {interiorFunctions} from './interior-shader.js'
// Material channels. Static details are batched by section instead of by colour.
export const PAINT=0, MATTE=1, LIGHT=2, WINDOW=3, PORT=4, FIRE=5, LAMP=6,
 BRASS=7, OAK=8, PLANK=9, FABRIC=10, STEEL=11, TILE=12, CHINA=13, ENAMEL=14,
 WALL=15, MIRROR=16, LEAF=17, CARPET=18, CHECK=19, WATER=20, GLASS=21, VELLUM=22, SILVER=23, CRYSTAL=24, TEA=25, DAMASK=26, SKIN=27, CANE=28, JACQUARD=29, LEATHER=30, MARBLE=31, PACKING=32, CAST=33, BULKHEAD=34, TICKING=35, WOOL=36
export const FUNNEL_RIM=-13, FORGING=-12, SPAR=-11, STACK=-1, HULL=-2, TEAK=-3, GOLD=-4, CABLE=-5, CANVAS=-6, ROOF=-7, IRON=-8, ICE=-9, BOAT=-10
export const vertexShader=`
attribute vec4 tint;
#ifdef CRAFT
 attribute float coverage;
 varying float craft;
 varying vec3 skiff;
#endif
varying vec4 c;
varying vec3 p,w,n;
uniform float tick;
void main(){
 p=position;
 #ifdef CRAFT
  craft=coverage;
  skiff=position;
  p=(instanceMatrix*vec4(position,1.)).xyz;
  n=normalize(mat3(instanceMatrix)*normal);
 #else
  n=mat3(modelMatrix)*normal;
 #endif
 w=(modelMatrix*vec4(p,1.)).xyz;
 c=tint;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`
export const fragmentShader=waterline+`
#ifdef SEAM
varying vec4 cutEdge;
#endif
#ifdef CRAFT
 varying float craft;
 varying vec3 skiff;
#endif
uniform float reveal,innerCut,endCut,power,tick,seaLevel,mirror,section,slope,hullH,blackout;
uniform vec3 eye;
uniform vec2 iceAt;
uniform float iceGlow;
uniform vec3 rupture;
uniform vec3 hullEye;
uniform vec4 contactPoint;
uniform float fadeShip,viewRadius;
uniform float flood[16];
uniform sampler2D poolMap;
uniform vec3 poolRange[16];
uniform sampler2D grainMap,lampField;
#ifndef INTERIOR
uniform sampler2D lightWells;
#endif
varying vec4 c;
varying vec3 p,w,n;
float hash1(float x){return fract(sin(x)*1658.87);}
vec4 grain(vec2 a){return texture2D(grainMap,a/256.);}
float seam(float a,float thickness){
 float df=max(fwidth(a),.0002);
 return (1.-smoothstep(thickness,thickness+df*.6,abs(fract(a+.5)-.5)))*(1.-smoothstep(thickness*1.4,thickness*8.,df));
}
float boards(vec2 a){
 vec2 plank=a*vec2(.42,7.0);
 plank.x+=hash1(floor(plank.y))*2.;
 float v=grain(floor(plank)).r;
 vec2 fibre=grain(vec2(a.x*1.314,a.y*76.05)).rg;
 float knot=grain(plank*vec2(2.2,3.36)).g;
 return .767+.197*v+.115*fibre.y+.13*(knot-.5)-.325*seam(plank.y,.025)-.25*seam(plank.x,.004);
}
#ifdef INTERIOR
uniform sampler2D folio;
${interiorFunctions}
#endif
${onDeckLight}
${enamel}
${revealGlass}
vec3 exterior(vec3 N,vec3 V,float kind,vec3 base,vec2 xy,float key,float rim,float powerOn){
 // Soft, cold skylight and warm spill from the open promenades.
 float up=clamp(.5+.5*N.y,0.,1.);
 float shade=max(dot(N,normalize(vec3(.35,.82,-.45))),0.);
 vec3 soft=mix(vec3(.078,.105,.157),vec3(.366,.48,.592),up);
 soft+=vec3(.11,.17,.27)*key+vec3(.07,.095,.145)*shade;
 float border=1.-smoothstep(69.,80.,abs(p.x));
 vec2 nearLamp=vec2(mod(p.x+3.1,6.2)-3.1,p.y-27.);
 float under=exp(-.16*dot(nearLamp,nearLamp))*border;
 float top=exp(-.11*pow(max(0.,abs(p.y-29.5)),2.))*(.42+.40*cos(p.x*1.39))*(.62+.32*cos(p.z*1.27));
 float ends=exp(-.085*pow(abs(p.y-24.),2.))*(.5+.5*cos(p.x*.71))*(1.-border);
 vec3 glow=vec3(1.,.61,.27)*(under*.59+top*.47+ends*.51)*powerOn;
 vec3 col=base*(soft+glow);
 vec3 reflectDir=reflect(-V,N);
 float edge=pow(rim,3.);
 vec3 specsky=vec3(.33,.53,.72)*pow(max(.0,reflectDir.y),3.);
 if((kind<-.5&&kind>-1.5)||kind<-12.5){
  float dy=p.y-28.882;
  float xx=p.x+dy*.1491;
  float xmid=52.28-32.82*floor((52.28-xx)/32.82+.5);
  vec2 curved=vec2((xx-xmid)*.98907/3.734,p.z/2.896);
  float theta=atan(curved.y,curved.x);
  float h=dy*.98907-(p.x-xmid)*.14746;
  // Radial coordinates keep laps, plates, rain streaks and rivet rows
  // aligned as the camera circles each elliptical barrel.
  vec2 panel=vec2(theta*1.9098593+.289,h*.644+.104);
  panel.x+=.467*mod(floor(panel.y),2.);
  vec2 joint=(fract(panel+.5)-.5)*vec2(1.744,1.552);
  float plate=grain(floor(panel)+xmid).y;
  float grime=grain(vec2(theta*54.+xmid,h*1.327)).z;
  float k=grain(vec2(theta*134.+xmid,2.3*h)).y;
  float lap=seam(panel.y,.00574)+.836*seam(panel.x,.00563);
  float lip=seam(panel.y-.012,.004)+seam(panel.x+.011,.0038);
  float panelShade=exp(-20.*abs(joint.x))+.815*exp(-27.*abs(joint.y));
  float upLight=.556+.493*max(0.,dot(N,normalize(vec3(.527,.173,.835))));
  float strip=pow(max(.0,dot(N,normalize(vec3(.22,.03,1.)))),16.);
  float wear=.883+.126*plate+.058*grime+.061*k;
  float foot=.543+.457*smoothstep(2.2,4.76,h);
  float heat=.345+.652*pow(1.-smoothstep(1.1,20.7,h),1.08);
  float lipShade=.784+.216*smoothstep(0.,1.12,abs(h-15.984));
  float pipe=1.-.387*exp(-22.*abs(curved.y));
  float streak=.833+.169*grime;
  float specular=pow(max(.0,dot(reflectDir,normalize(vec3(-.28,.054,.951)))),15.);
  float sun=pow(max(.0,dot(reflectDir,normalize(vec3(.793,-.423,.376)))),9.);
  if(kind<-12.5){
    col=vec3(.041,.047,.058)*(.474+key)+soft*.053;
    col+=vec3(.106,.124,.153)*specular*(.496+.492*k)+vec3(.133,.107,.082)*sun*.584*powerOn;
    col+=vec3(.102,.120,.171)*strip*streak;
    col+=vec3(.087,.069,.049)*powerOn*(1.-smoothstep(16.,18.,h))*(.52+.48*key);
    col*=.59+.41*smoothstep(0.,.41,20.313-h);
  }else{
    vec3 cold=vec3(.178,.212,.265)*(.483+.517*key);
    vec3 spot=vec3(.923,.862,.69)*upLight*(.213+heat*.523)*powerOn;
    col=base*(cold+spot)*foot*pipe*lipShade;
    col+=vec3(.152,.157,.166)*(strip*.327+specular*.46)*streak;
    col+=vec3(.184,.142,.092)*sun*powerOn;
    col*=1.-.224*smoothstep(14.82,15.92,h)*(.613+.62*grime);
  }
  col*=wear*(1.-.135*panelShade-.201*lap+.177*lip);
  col+=vec3(.142,.171,.203)*edge;
  if(distance(w,cameraPosition)<64.){
    vec2 f=abs(joint);
    float bolt=min(length(vec2(f.x-.044,(fract(h*7.61)-.5)*.131)),length(vec2(f.y-.044,(fract(theta*24.84)-.5)*.131)));
    float nail=1.-smoothstep(.019,.022+.54*fwidth(bolt),bolt);
    col=mix(col,col*.485+vec3(.222,.198,.146),nail*(1.-smoothstep(24.,64.,distance(w,cameraPosition))));
  }
 }else if(kind<-1.5&&kind>-2.5){
  float sh=p.x<0.?1.53*pow(-p.x/134.55,2.5):3.96*pow(p.x/134.55,2.65);
  float y=p.y-sh;
  float bands=(y+.27)/1.416;
  float row=floor(bands);
  float plate=(p.x+mod(row,2.)*4.3)/8.6;
  float panels=grain(vec2(floor(plate),row)).r;
  float lit=pow(max(0.,1.-abs(y-19.92)*.27),2.)*(.55+.35*cos(p.x*2.45));
  float scuff=grain(xy*vec2(3.8,1.91)).r*.044+grain(xy*17.).z*.035;
  vec3 iron=base*(.80+.18*panels+scuff-.25*seam(bands,.008)-.15*seam(plate,.0018));
  float hand=exp(-pow(max(0.,abs(y-15.)),2.)*.082)*(.4+.57*sin(p.x*2.21+p.y*.27));
  col=iron*(soft*1.34+vec3(.42,.21,.065)*powerOn*lit)+vec3(.039,.019,.011)*hand*powerOn;
  col+=vec3(.05,.067,.088)*pow(max(0.,.62-N.x*.37),3.)*smoothstep(10.,24.,p.y);
  col*=.895+.127*smoothstep(.0,5.,abs(y-18.));
  float closeHull=(1.-smoothstep(43.,140.,distance(w,cameraPosition)));
  col+=vec3(.078,.129,.183)*edge+specsky*.093;
  col*=1.-closeHull*.169;
  if(closeHull>.0001){
   // Staggered laps and two rows of fasteners. The two directions of
   // a butt or lap get opposite slopes on the dome of a rivet.
   vec2 welds=(fract(vec2(plate,bands)+.5)-.5)*vec2(8.6,1.416);
   vec2 rivet=vec2((fract(p.x*7.2+.5)-.5)*.139,welds.y-sign(welds.y)*.055);
   vec2 bolt=vec2(welds.x-sign(welds.x)*.047,(fract(y*6.9+.5)-.5)*.145);
   vec2 nearest=dot(rivet,rivet)<dot(bolt,bolt)?rivet:bolt;
   float s=length(nearest);
   float thick=clamp(fwidth(s)*.59,.001,.018);
   float head=1.-smoothstep(.021-thick,.021+thick,s);
   float lens=1.-smoothstep(.018,.114,max(fwidth(y),fwidth(p.x)));
   float rowShade=exp(-abs(welds.y)*19.)+.41*exp(-abs(welds.x)*29.);
   vec4 scale=grain(p.xy*vec2(2.42,2.73)+vec2(.1,.419)*panels);
   vec3 lacquer=grain(p.xy*vec2(14.2,17.23)+.726*scale.rb).rgb;
   vec3 pits=grain(p.xy*vec2(71.,57.)+.832*lacquer.rb).rgb;
   vec3 fleck=grain(p.xy*vec2(208.,206.)+1.19*pits.xy).rgb;
   float trail=grain(p.xy*vec2(27.,2.62)+.235*scale.rg+.164*lacquer.rg).r;
   // A subtle vertical trail on the top of an irregular painted skin.
   float ripples=.315*scale.r+.337*lacquer.g+.224*pits.g+.14*fleck.b;
   float drops=smoothstep(.672,.911,.555*trail+.19*lacquer.g+.233*scale.b+.195*fleck.x);
   float film=.766+.406*ripples+.054*trail;
   float oil=exp(-.327*abs(w.y-seaLevel));
   float lip=seam(bands+.013,.0026);
   vec3 metal=col*film*(1.-.49*rowShade);
   float grime=smoothstep(.57,.962,scale.g*.48+lacquer.g*.294+fleck.z*.421);
   metal+=vec3(.043,.041,.038)*grime;
   // Fresnel and specular terms over the broad plates, not an additional
   // layer painted onto the outline. The wet enamel catches the sea and
   // the low ice face at shallow angles.
   vec3 bump=normalize(N+vec3(.051*(lacquer.x-.5)+.164*(pits.x-.5),.16*(scale.a-.5)+.269*(pits.z-.5),.07*(scale.b-.5)));
   float sky=max(.0,reflect(-V,bump).y+.19);
   float wave=smoothstep(.418,.744,.337*scale.z+.257*lacquer.x+.334*pits.z+.17*fleck.r);
   float highlight=pow(max(0.,dot(bump,normalize(V+vec3(.67,.84,.065)))),46.);
   metal+=vec3(.119,.178,.253)*oil*(wave*(.13+.63*edge)+.346*drops);
   metal+=vec3(.099,.139,.19)*oil*(.57*sky+.58*edge);
   metal+=vec3(.218,.239,.247)*highlight*(.42+.65*wave);
   float berg=iceGlow*smoothstep(8.,14.,p.z+6.)*exp(-.00074*(p.x-iceAt.x+21.)*(p.x-iceAt.x+21.));
   float litBand=exp(-.223*abs(w.y-13.3))*(.57+.69*ripples);
   metal+=vec3(.062,.127,.17)*berg*litBand*(.46+.68*wave+.61*oil);
   vec3 light=texture2D(lampField,vec2(p.x/270.+.5,(p.y-9.)/16.)).rgb;
   float lamp=light.r*(.66+.387*wave)+light.g*(.29+drops+.47*wave);
   lamp*=powerOn;
   metal+=vec3(.261,.146,.052)*lamp*(.69+1.847*drops+.55*grime);
   float sheen=light.g*(.44+.38*ripples)+light.r*.29;
   float beads=smoothstep(.668,.949,.39*pits.g+.396*fleck.g+.253*lacquer.g);
   metal+=vec3(.836,.518,.176)*powerOn*sheen*(.384*drops+2.31*beads+.324*highlight);
   metal+=vec3(.381,.573,.792)*beads*(.154+oil+.743*litBand*berg)*(.411+.493*wave);
   metal*=1.-.61*light.b;
   float dome=sqrt(max(0.,1.-s*s*1989.));
   vec3 bulge=normalize(vec3(nearest*43.,dome+.03));
   vec3 source=normalize(vec3(-.317,.892,.322));
   float spot=pow(max(0.,dot(bulge,source)),6.);
   float foot=1.-smoothstep(.023,.036+thick,s);
   float heads=lens*smoothstep(.17,.34,abs(p.y-3.1));
   metal*=1.-.667*foot*heads;
   vec3 fastener=col*.886+vec3(.069,.124,.182)*(.35+.51*bulge.y)+vec3(.306,.462,.612)*spot;
   fastener+=vec3(.484,.257,.081)*powerOn*(.161+1.694*lamp)*(.25+.42*dome+1.21*spot);
   metal=mix(metal,fastener,head*heads);
   metal+=vec3(.167,.246,.291)*lip*(.237+.427*lacquer.g+.36*pits.y+.37*oil);
   metal+=vec3(.344,.205,.105)*lip*lamp;
   col=mix(col,metal*vec3(.85,.825,.81),closeHull);
  }
  col+=vec3(.171,.215,.228)*seam(bands+.013,.003)*(1.-closeHull);
  if(p.y<10.5&&p.y>0.)col+=vec3(.113,.028,.008)*(.26+.74*powerOn);
  // Pairs of riveted laps, staggered butts, scale and run-off. Keep
  // seams in the plating frame and the wet tracks in the gravity frame.
  float damp=smoothstep(.044,.245,abs(slope))*(1.-.52*power);
  if(damp>.001){
    vec2 face=p.y<.088?p.xz:p.xy;
    float level=(p.y<.088?abs(p.z):p.y-sh)*.796+.35;
    float along=face.x/8.28+mod(floor(level),3.)*.333;
    vec2 uvp=vec2(along,level);
    vec2 off=fract(uvp+.5)-.5;
    vec2 grits=grain(floor(uvp)*1.401).rb;
    float pitch=abs(p.x)*.707+p.y*.163;
    float lap=seam(level,.019),butt=seam(along,.0029);
    float line=clamp(lap+butt,.0,1.);
    float lip=seam(level+.029,.013)+.768*seam(along+.005,.0019);
    float weather=grain(face*vec2(1.473,3.209)).r;
    float rust=grain(face*vec2(9.793,.632)).g;
    float runs=grain(vec2(8.21*w.x+6.981*w.z,w.y*.242-.734*tick)).y;
    float dark=.66+.275*grits.r+.133*weather+.13*rust;
    vec2 rivetPair=vec2((fract(p.x*6.87+.5)-.5)*.145,(abs(off.y)-.054)*1.26);
    float dotSize=length(rivetPair);
    float bolts=(1.-smoothstep(.021,.025+.31*fwidth(dotSize),dotSize))*(1.-smoothstep(.106,.32,fwidth(level)));
    float light=.56+.44*cos(pitch-.171);
    vec3 patina=vec3(.132,.088,.067)*weather*grits.g*rust;
    vec3 deepRed=vec3(.154,.035,.017)*(.6+.32*N.y+.21*key);
    vec3 metal=mix(deepRed,col,smoothstep(9.97,10.451,p.y));
    metal*=dark*(.77+.23*light)*(1.-.556*line);
    metal+=patina*.37;
    metal+=vec3(.064,.086,.103)*lip*(.17+.83*weather);
    metal+=vec3(.088,.121,.145)*bolts*(.515+.489*sign(rivetPair.y));
    float striping=smoothstep(.564,.998,runs)*(.232+.74*weather);
    float wet=1.-smoothstep(7.,20.,p.y);
    float drips=exp(-.064*abs(w.y-seaLevel));
    float reflection=pow(1.-abs(dot(N,V)),2.);
    float rimline=smoothstep(.17,.87,abs(dot(N,normalize(vec3(.575,-.21,.76)))));
    vec3 glaze=vec3(.125,.175,.232)*(striping*.716+.79*reflection+.116*rust)*(.34+.66*drips);
    float glint=pow(max(.0,dot(N,normalize(vec3(-.21,.734,.59)+V))),16.);
    metal+=glaze*(.31+.83*wet+.472*rimline);
    metal+=vec3(.123,.159,.183)*glint*(.717+.275*weather+.282*runs);
    // Cold backlighting picks out the wet rail against unlit steel.
    float wash=smoothstep(.01,.131,abs(slope))*(1.-powerOn);
    float droplet=grain(face*vec2(8.717,9.7)+grits*.743).r;
    float facets=grain(face*vec2(33.87,30.)+droplet*.42).g;
    float thin=pow(clamp(.49*runs+.318*facets+.33*droplet,0.,1.),6.);
    float sea=exp(-.065*abs(w.y-seaLevel));
    metal*=mix(vec3(1.),vec3(.763,.774,.738),wash);
    metal+=vec3(.151,.226,.289)*wash*(.261*sea+.637*thin)*(.236+.886*rimline);
    metal+=vec3(.11,.135,.158)*wash*(.91*line+.14*lip)*(.37*facets+.46*weather);
    metal+=vec3(.211,.259,.346)*wash*edge*(.58+.395*thin);
    col=mix(col,metal,damp*.936);
  }
  float black=smoothstep(10.23,10.79,p.y)*smoothstep(18.,98.,distance(w,cameraPosition))*powerOn;
  if(black>.001)col=mix(col,blueBlack(N,V,powerOn,row,plate,bands),black);
  col+=vec3(.09,.13,.16)*max(0.,1.-abs(w.y-seaLevel)*1.36);
 }else if(kind<-2.5&&kind>-3.5){
  col*=boards(p.xz)*(.86+.14*smoothstep(.0,.65,abs(p.z)-7.));
  col+=specsky*.12;
 }else if(kind<-3.5&&kind>-4.5){
  col=base*(soft+.14+glow*1.2+specsky*.7);
  col+=vec3(.57,.41,.22)*(.21+.79*power)*pow(max(0.,reflectDir.y),22.);
  if(p.y<9.){
    // Cast propeller bronze. In the dark the dominant light is a cold
    // sky strip reflected in the metal, with a warmer machined edge.
    vec2 polish=grain(xy*vec2(38.7,33.2)).rg;
    float mark=grain(vec2(p.x*18.71,length(p.yz)*58.21)).r;
    float stain=grain(p.yz*vec2(5.52,4.86)+p.x*2.432).g;
    float scratch=grain(p.yz*vec2(54.8,109.)+p.x*5.39).b;
    vec3 tone=vec3(.214,.142,.077)*(.741+.448*stain+.214*polish.g);
    float cold=.084+.31*max(.0,N.y)+.39*max(.0,N.z);
    float facing=abs(dot(N,V));
    vec3 R=reflectDir;
    float sky=pow(max(0.,R.y),2.)*.644;
    float sliver=exp(-72.*(R.y-.021)*(R.y-.021))*(.266+.632*stain);
    float hot=pow(max(.0,dot(R,normalize(vec3(-.51,.732,.47)))),8.);
    float silver=pow(max(.0,dot(R,normalize(vec3(.336,.691,-.134)))),11.);
    float fresnel=pow(max(.0,1.-facing),2.63);
    float band=exp(-52.*(N.y+.37*N.x-.34)*(N.y+.37*N.x-.34));
    float wet=.642+.212*polish.x+.282*mark+.261*scratch;
    col=tone*(.334+.673*cold);
    col+=vec3(.614,.539,.431)*(sky+.71*sliver+.413*band)*wet;
    col+=vec3(.617,.55,.435)*hot+vec3(.587,.651,.769)*silver;
    col+=vec3(.376,.401,.462)*(fresnel*.945+.38*max(0.,stain-.62));
    col*=.73+.27*smoothstep(.0,.757,w.y-seaLevel);
    col+=vec3(.411,.347,.254)*pow(max(0.,dot(normalize(V+vec3(.16,.84,.39)),N)),37.);
    vec3 bronze=vec3(.685,.585,.489);
    col=bronze*(1.-exp(-1.014*col/bronze));
    col+=vec3(.265,.276,.289)*pow(max(.0,R.y),11.)*pow(stain,2.);
    float cutGlow=smoothstep(82.,126.,-reveal)*smoothstep(.1,.8,V.z)*powerOn;
    float specular=pow(max(.0,dot(R,normalize(vec3(.739,.396,-.371)))),3.);
    col+=cutGlow*vec3(.695,.398,.151)*(.171+.371*abs(N.x)+.63*specular+.46*fresnel);
  }
 }else if(kind<-4.5&&kind>-5.5){
  col=base*(vec3(.37,.41,.47)+.19*key)+powerOn*vec3(.159,.121,.076)*(.52+.61*key);
 }else if(kind<-5.5&&kind>-6.5){
  col*=.8+.15*grain(xy*vec2(6.,2.)).r;
 }else if(kind<-6.5&&kind>-7.5){
  col=base*(soft+glow)*(.83+.15*grain(p.xz*vec2(4.,.51)).b-.28*seam(p.x*1.6,.04));
 }else if(kind<-11.5){
  vec2 patina=grain(xy*vec2(25.,46.)).rg;
  float pit=grain(xy*vec2(173.,213.)).r;
  vec3 sky=vec3(.435,.565,.737)*pow(max(0.,dot(reflectDir,normalize(vec3(-.38,.69,.74)))),13.);
  vec3 hot=vec3(.50,.319,.153)*pow(max(0.,dot(reflectDir,normalize(vec3(-.76,.27,.467)))),9.)*power;
  col=base*(soft*1.17+glow*1.15)*(.633+.58*patina.x+.23*pit);
  col+=(sky+hot+specsky*.37)*(.239+.55*patina.y+.15*pit);
  col+=vec3(.205,.254,.302)*edge+vec3(.066,.032,.016)*pow(pit,3.);
  float polish=max(0.,dot(reflectDir,normalize(vec3(-.217,.781,.533))));
  col+=vec3(.193,.224,.251)*pow(polish,17.)*(.17+.831*pit);
  col*=.871+.244*pit;
 }else if(kind<-10.5){
  vec3 ochre=vec3(.559,.365,.201)*(.47+.53*dot(N,normalize(vec3(.41,.18,.675))));
  col+=ochre*powerOn;
 }else if(kind<-9.5&&kind>-10.5){
  float stripe=0.;
  #ifdef CRAFT
  float h=skiff.y-.0091*skiff.x*skiff.x;
  stripe=seam(h*8.7,.043)*.73+seam(skiff.x*4.2,.035)*seam(h*8.7+.21,.053)*.56;
  #endif
  float davit=smoothstep(23.,28.,p.y)*power;
  float rimLight=.18+.42*max(0.,N.z)+.28*max(0.,N.y);
  col=base*(vec3(.153,.203,.255)+soft+glow*.67+vec3(.478,.34,.21)*davit*rimLight)*(.91+.064*grain(xy*vec2(1.,32.)).b-stripe*.28);
  col+=specsky*.18+vec3(.09,.124,.193)*edge;
  #ifdef CRAFT
  float ochre=smoothstep(.16,1.,grain(skiff.xy*vec2(.85,.12)+tick*.023).g);
  col+=vec3(.182,.097,.03)*ochre*power*max(0.,N.z)*exp(-.051*(abs(w.z)-21.));
  float weathering=grain(skiff.xy*vec2(21.,43.)).g;
  float drip=grain(skiff.xy*vec2(39.,3.4)).y;
  float waterShade=1.-smoothstep(12.,23.,w.y);
  float lampSide=max(0.,.381+.42*N.z*sign(w.z)-.11*N.y);
  col*=mix(vec3(1.),vec3(.811,.724,.57),waterShade*power);
  col+=base*vec3(.31,.183,.068)*lampSide*power*waterShade;
  col*=.91+.17*weathering-.18*pow(drip,3.);
  col*=.53+.47*smoothstep(.0,.24,w.y-seaLevel);
  col*=1.-stripe*.41;
  col*=.63+.37*power;
  #endif
 }else if(kind<-7.5&&kind>-8.5){
  col+=specsky*.29+vec3(.21,.21,.18)*edge;
 }else{
  col+=specsky*.053+vec3(.07,.116,.16)*edge;
 }
 #if !defined(CRAFT) && !defined(INTERIOR)
  if(powerOn<.998&&kind>-.5&&p.y>18.){
    float deck=fract((p.y-22.57)*.36496);
    float sill=smoothstep(.0,.164,deck)*(1.-smoothstep(.912,1.,deck));
    float section=grain(vec2(p.x*1.61,p.y*1.13)).y;
    float fine=grain(p.xy*vec2(23.,17.)+.93*section).x;
    float wet=grain(vec2(9.65*w.x+3.68*w.z,1.37*w.y-tick*1.71)).r;
    float lap=seam(p.x*.545,.028)*seam((p.y-22.57)*.365,.257);
    vec3 darkness=col*(.437+.144*sill+.226*section+.113*fine-.193*lap);
    float light=pow(max(.0,dot(N,normalize(vec3(-.42,.61,.72)))),6.);
    darkness+=vec3(.222,.262,.307)*(.186*light+.138*pow(wet,3.)+.463*edge);
    col=mix(col,darkness,1.-powerOn);
  }
 #endif
 #ifdef CRAFT
  if(kind> -6.5&&kind< -2.5){
    float launchWarmth=power*exp(-.035*abs(w.z-14.*sign(w.z)))*(1.-smoothstep(15.,23.,w.y));
    col=col*mix(vec3(1.),vec3(1.23,.954,.653),launchWarmth);
    col+=base*launchWarmth*vec3(.355,.169,.072)*(.81+.27*N.y);
  }
 #endif
 #if !defined(INTERIOR) && !defined(CRAFT)
 if(p.x>77.&&p.y>20.46&&p.y<32.){
   float d=1.;
   float mask=d*smoothstep(77.,81.,p.x)*smoothstep((p.x<96.45?20.52:24.02),(p.x<96.45?20.85:24.21),p.y);
   if(mask>.0001){
    vec3 lit=lamplight(mat3(hullInverse)*N,mat3(hullInverse)*V,base,kind);
    float teak=abs(kind+3.)<.04?1.:0.;
    float damp=grain(p.xz*vec2(1.89,6.618)).r;
    float wood=grain(p.xz*vec2(7.,274.)+damp*.73).y;
    col*=1.-teak*mask*(.143-.251*wood);
    float service=exp(-.167*pow(abs(p.x-108.21),2.)-.12*pow(abs(abs(p.z)-3.263),2.));
    lit+=vec3(.611,.379,.180)*service*base*(.35+.517*max(0.,dot(N,normalize(vec3(-.86,.49,-.51)))));
    col=mix(col,col*vec3(.631,.715,.817)*(1.-.207*teak)+lit*powerOn*(1.+.543*smoothstep(32.,112.,distance(w,cameraPosition))),mask);
    if(p.x<96.45&&viewRadius<58.){
      float strength=mask*(1.-smoothstep(27.,58.,viewRadius));
      if(teak>.5&&N.y>.85&&p.y<21.61){
        col=mix(col,wellBoards(N,V,powerOn),strength);
      }else if(kind<.1){
        vec3 offset=vec3(82.1,23.31,10.08*sign(p.z))-p;
        vec3 L=normalize(offset),n=mat3(hullInverse)*N,v=mat3(hullInverse)*V;
        vec3 warm=vec3(.92,.556,.278)*powerOn;
        float edge=pow(1.-abs(dot(N,V)),2.37);
        float d2=dot(offset,offset);
        vec3 dust=grain(p.xz*174.+p.y*217.).rgb;
        vec3 pit=grain(p.xy*381.+p.z*261.).rgb;
        vec3 rough=normalize(n+.128*(dust-.5)+.077*(pit-.5));
        float metal=pow(max(.0,dot(rough,normalize(L+v))),42.);
        float wear=smoothstep(.816,1.06,.59*pit.r+.57*dust.b+.113*edge);
        float incident=max(.0,dot(rough,L));
        float speckle=.42*wear+.77*metal+.32*pow(max(.0,dot(rough,normalize(L+v))),9.);
        col*=mix(1.,.913+.074*pit.r+.104*dust.b,strength);
        float twist=abs(kind+5.)<.1?.47+.51*sin(p.y*274.+atan(n.z,n.x)*5.):.0;
        float mottled=clamp(.88+.28*pit.b+.25*dust.r,.85,1.1);
        col+=warm*strength*(9.17/(d2+1.64))*(.344*edge*incident+speckle+base*(.183+.278*incident))*mottled;
        col+=warm*strength*edge*(.161*pow(wear,2.)+.27*twist);
        col*=1.-twist*.322;
      }
    }
   }
 }
 #endif
 #if !defined(INTERIOR)
 // Distant lights read as individual warm sources under an otherwise
 // dark cornice. The open after part of A deck is set far back.
 float scale=smoothstep(22.,115.,distance(w,cameraPosition))*powerOn;
 if(scale>.001){
   float underdeck=smoothstep(19.66,20.1,p.y)*(1.-smoothstep(27.95,28.38,p.y));
   float midship=1.-smoothstep(72.,79.,abs(p.x));
   float above=smoothstep(28.,34.,p.y);
   float aft=smoothstep(-5.,19.,-p.x);
   float sh=underdeck*midship;
   float row=fract((p.y-19.83)*.36496);
   float blind=smoothstep(.727,1.,row)*sh;
   float dim=(1.-.46*blind)*(1.-.294*sh*aft);
   if(abs(kind)<.48||kind==-7.||kind==-10.||kind==-8.){
     float sky=max(0.,dot(N,normalize(vec3(-.54,.58,.371))));
     float under=1.-smoothstep(9.41,13.,abs(p.z));
     float lamp=(.245+.56*grain(p.xz*vec2(.56,.82)).r)*smoothstep(.28,1.,N.y);
     float tone=dim*(.713-.185*sh-.233*above-.214*midship*under+.105*sky);
     vec3 colour=col*max(.19,tone);
     colour+=vec3(.427,.282,.162)*lamp*base*(.72+.26*grain(p.xy*.67).y);
     colour+=vec3(.127,.161,.19)*edge*(.31+.69*above);
     col=mix(col,colour,scale);
   }else if(kind==-1.){
     col*=1.-.183*scale;
   }else if(kind==-13.){
     float sheen=pow(max(.0,dot(reflectDir,normalize(vec3(-.42,-.24,.792)))),113.);
     col=mix(col,col*vec3(.533,.486,.443)+vec3(.111,.119,.129)*sheen,scale);
   }else if(kind==-11.){
     col*=1.-scale*(.4-.302*abs(N.y));
   }else if(kind==-4.){
     col*=1.-scale*(p.y>36.?.764:.28);
   }
 }
 #endif
 return col;
}
void main(){
 #ifndef CRAFT
 if(rupture.x!=0.){
   float d=p.x+22.1172;
   if(abs(d)<12.&&rupture.y>0.){
      float k=rupture.y;
      float j=floor(p.y*1.459)+floor(p.z*2.83)*.07;
      float ragged=sin(j*8.12)+.46*sin(j*23.1)+.19*sin(j*63.);
      float gap=max(0.,(21.3-p.y)*.123*k);
      gap+=rupture.z*(.31+smoothstep(19.,28.,p.y)*1.1);
      d+=ragged*k*.56-rupture.x*gap;
   }
   if(d*rupture.x<0.)discard;
 }
 #endif
 #ifdef SPINE
 if(p.x<=innerCut||p.x>=endCut||hullEye.z<-.2)discard;
 #endif
 #ifdef OPEN
 float band=140.;
 if(mirror<.5&&p.x>reveal&&p.x<endCut&&p.z>.0001){
   // Follow the turn of the bilge and curve around the two nameboards.
   // Leave a reveal of original steel along both ends and the flat keel.
   float bow=128.67-7.55*pow(1.-smoothstep(.89,6.24,p.y),2.)-16.38*smoothstep(17.748,22.467,p.y);
   // Open far enough to see the forepeak seam in a close inspection.
   bow=mix(bow,129.12,smoothstep(.45,1.55,p.y)*(1.-smoothstep(5.,8.,p.y))*(1.-smoothstep(18.,49.,viewRadius)));
   bow-=3.82*smoothstep(12.7,16.2,p.y)*(1.-smoothstep(17.55,21.57,p.y));
   float stern=118.77+4.07*smoothstep(1.6,14.6,p.y)-4.81*smoothstep(17.1,20.81,p.y);
   float turn=.933-p.y-1.28*smoothstep(.285,.76,p.z);
   band=max(max(p.x-bow,-p.x-stern),turn);
   if(band<0.)discard;
 }
 #endif
 float deep=max(0.,seaLevel-w.y);
 #if defined(SPINE) || defined(INTERIOR)
 bool inside=p.x>innerCut&&p.x<endCut&&hullEye.z>-9.95;
 #else
 bool inside=p.x>reveal&&p.x<endCut&&hullEye.z>-9.95;
 #endif
 #if !defined(INTERIOR) && !defined(CRAFT) && !defined(SPINE)
 // Expose the full stem, sternpost and screws as the section opens.
 if(hullEye.z>-.3&&((p.x<-111.&&reveal<-117.&&p.x>reveal+(reveal+117.)*1.47&&endCut>-114.)||
     (p.x>116.&&endCut>119.&&p.x<endCut+(endCut-119.)*.78&&reveal<117.)))inside=true;
 #endif
 #ifdef CRAFT
 // The same cross-section hides a foreground boat, both its falls and
 // its reflection together while it would overlap the open decks.
 if(craft<.001||(craft<.999&&craft<grain(gl_FragCoord.xy).r))discard;
 inside=false;
 #endif
 float lensLevel=meniscus();
 if(deep>.001&&(!inside||mirror>.5)&&(mirror>.5||lensLevel>=0.))discard;
 vec3 N=normalize(n),V=normalize(cameraPosition-w);
 if(dot(V,N)<0.)N=-N;
 float key=max(0.,dot(N,normalize(vec3(-.38,.71,.58))));
 float rim=max(0.,1.-abs(dot(N,V)));
 vec2 xy=abs(N.y)>.74?p.xz:abs(N.z)>.55?p.xy:p.zy;
 float kind=c.a;
 vec3 base=c.rgb;
 int bin=p.x>7.14?(p.x>75.72?(p.x>106.81?(p.x>120.53?0:1):(p.x>91.27?2:3)):(p.x>41.89?(p.x>59.26?4:5):(p.x>24.52?6:7))):(p.x>-60.52?(p.x>-22.12?(p.x>-11.14?8:9):(p.x>-43.15?10:11)):(p.x>-96.18?(p.x>-79.72?12:13):(p.x>-113.57?14:15)));
 // The double bottom is isolated. A few centimetres of incoming
 // water on the tank top must never tint the whole keel below it.
 float floorLevel=bin==10?1.98:1.60;
 float waterLine=flood[bin]+p.x*slope;
 #if defined(INTERIOR) || defined(SPINE)
 if(flood[bin]>-70.&&viewRadius<108.&&mirror<.5){
   vec3 span=poolRange[bin];
   float station=clamp((p.x-span.x)*span.y,.0,119.999);
   int col=int(station);
   float localLevel=mix(texelFetch(poolMap,ivec2(col,bin),0).r,texelFetch(poolMap,ivec2(col+1,bin),0).r,fract(station));
   if(span.z>.5){
     int base=16+26*bin;
     float low=mix(texelFetch(poolMap,ivec2(col,base),0).r,texelFetch(poolMap,ivec2(col+1,base),0).r,fract(station));
     float lane=clamp((p.z-low)/(2.234-low),.0,.99999)*24.;
     ivec2 ix=ivec2(col,base+1+int(lane));
     float a=texelFetch(poolMap,ix,0).r,b=texelFetch(poolMap,ix+ivec2(1,0),0).r;
     float c0=texelFetch(poolMap,ix+ivec2(0,1),0).r,d=texelFetch(poolMap,ix+ivec2(1,1),0).r;
     localLevel=mix(mix(a,b,fract(station)),mix(c0,d,fract(station)),fract(lane));
   }
   waterLine=mix(localLevel,waterLine,smoothstep(61.,108.,viewRadius));
 }
 #endif
 float wet=p.y>=floorLevel-.007?max(0.,waterLine-p.y):0.;
 #ifdef CRAFT
 wet=0.;
 #elif !defined(INTERIOR) && !defined(SPINE)
 // An internal pool cannot draw its waterline through the outer steel.
 if(c.a< -1.99&&p.y<6.7)wet=0.;
 #endif
 float powerOn=power*(1.-smoothstep(.04,.56,wet));
 #ifdef INTERIOR
 // The room darkens gradually once a light is under water. Cold diffuse
 // light still reveals the geometry behind the cut surface.
 float residual=power*min(.69,wet*1.3)*exp(-.043*wet);
 if(kind>6.5||kind<1.5)powerOn=max(powerOn,residual);
 #endif
 vec3 lit;
 if(kind>=1.5&&kind<6.5){
  float luma=kind<2.5?1.61:kind<3.5?1.24:kind<4.5?2.33:kind<5.5?2.28:4.12;
  #ifdef INTERIOR
  if(kind>5.5&&profile.z>.86&&profile.w>.5){
    luma*=1.+1.91*smoothstep(22.,131.,distance(cameraPosition,w));
  }
  #endif
  #ifndef INTERIOR
  if(kind>=2.5&&kind<4.5){
    vec2 coords=base.xy*2.-1.;
    bool pane=kind>3.08&&kind<3.43;
    bool nav=kind>3.24&&kind<3.32;
    bool forward=kind>3.35&&kind<3.43;
    bool port=kind>4.08&&kind<4.21;
    if(port||pane){
      base=mix(vec3(.888,.535,.241),vec3(1.,.873,.633),clamp((c.b-.54)*2.9,0.,1.));
      float cell=floor(.5+(fract(kind)-(nav?.25:forward?.375:.125))*500.);
      vec2 address=vec2(mod(cell,4.),floor(cell*.25));
      vec2 rel=vec2(dot(vec3(-N.z,0.,N.x),V),-V.y)/max(.31,dot(N,V));
      vec2 st=.5+coords*(pane?.328:.429)+.104*rel+vec2(.082*sin(4.7*cell),.042*cos(2.1*cell));
      vec3 room=texture2D(lightWells,(address+clamp(st,.028,.972))*.25).rgb;
      float close=1.-smoothstep(32.,124.,distance(cameraPosition,w));
      float glassShade=1.-smoothstep(.18,.996,abs(dot(N,V)));
      vec3 image=vec3(.159,.085,.044)+room*vec3(1.19,1.17,1.016);
      image*=.92+.136*grain(coords*vec2(42.,67.)).b;
      if(pane){
        float inset=abs(coords.x+.02*rel.x)+.037*sin(11.*coords.y);
        float drape=smoothstep(.592,.86,inset);
        image*=1.-drape*(.52+.235*sin(45.*coords.x));
        image+=vec3(.092,.037,.008)*pow(max(0.,sin(47.*coords.x)),3.)*drape;
      }
      if(nav||forward)image=projectedPane(coords,rel,image,cell,nav,forward);
      image*=1.-glassShade*(nav||forward?.156:.327);
      image*=mix(vec3(1.),vec3(.894,.823,.718),close);
      luma*=1.-close*(port?.372:.17);
      base=mix(base,image,(nav||forward?.786+.165*close:(pane?.196:.13)+.709*close));
    }
    float scale=smoothstep(24.,108.,distance(w,cameraPosition));
    float torch=grain(vec2(floor(p.x*.74),floor(p.y*.43))).r;
    float blinds=.71+.386*torch;
    float vig=.9+.17*sin(.77*p.x+.012*p.y);
    luma*=mix(.76+vig*.3,blinds*vig,.87);
    if(port){
      float r=length(coords);
      luma*=mix(1.,.583+.831*torch,scale);
      if(r>1.)discard;
      float margin=max(.018,fwidth(r)*.52);
      float ring=smoothstep(.754-margin,.78+margin,r);
      float glint=exp(-170.*(r-.85)*(r-.85));
      vec3 rim=vec3(.093,.074,.056)+vec3(.488,.386,.229)*glint*(.44+.49*coords.y);
      rim+=vec3(.328,.248,.161)*glint*max(0.,coords.y-coords.x*.45);
      float phi=atan(coords.y,coords.x);
      vec2 screw=vec2((r-.88)*1.1,(fract(phi*1.27323954+.5)-.5)*.764);
      float bolt=(1.-smoothstep(.023,.039,length(screw)))*(1.-smoothstep(.036,.154,margin));
      rim+=vec3(.334,.262,.172)*bolt*smoothstep(-.026,.013,screw.x);
      base=mix(base,rim*.428,ring);
      vec2 inset=coords+vec2(-N.z*V.x+N.x*V.z,-V.y)*.341;
      float recess=smoothstep(.621,.79,length(inset));
      float nearGlass=1.-smoothstep(.009,.18,margin);
      luma*=mix(.711,1.,smoothstep(-1.,.24,coords.y))*(1.-.734*recess*nearGlass*(1.-ring));
    }else if(pane){
      float inset=min(1.-abs(coords.x),1.-abs(coords.y));
      float dark=1.-smoothstep(.0,.244,inset);
      float casement=1.-smoothstep(.023,.047+fwidth(coords.x),abs(coords.x));
      base*=1.-.28*dark-(forward||nav?.0:.391)*casement;
      luma*=.88+.16*coords.y;
    }
    if(kind<3.5){
     float drape=.76+.225*smoothstep(.0,.59,abs(sin(p.x*3.41+p.z*1.89+.1)));
     luma*=drape+.163;
     // Cornices and mullions shield lamps from oblique sightlines.
     float bay=floor(p.x*.523);
     float windowID=grain(vec2(bay*3.72,floor(p.y*.36)*11.399)).r;
     float side=smoothstep(.48,.86,abs(N.z));
     float aft=smoothstep(.06,8.,-p.x)*side;
     float bright=smoothstep(.25,.847,windowID*.524+.476*torch);
     float high=smoothstep(24.9,25.86,p.y)*(1.-smoothstep(27.16,28.14,p.y));
     float gate=(1.-.536*aft)*(1.-.21*side*(1.-high));
     float light=(.744+1.079*bright+.121*high)*gate;
     if(pane&&!nav&&!forward){
       base*=vec3(.972,1.057,1.136);
       light*=.827-.181*high+.296*(1.-high);
     }
     if(!pane)light*=.74+.447*pow(abs(sin(p.z*2.32+.31*p.x)),2.);
     base=mix(base,base*vec3(1.11,.964,.914),scale*.91);
     luma*=mix(1.,light,scale*.893);
     if(p.x>73.98&&abs(N.x)>.785&&!forward&&!nav){
       vec2 plane=vec2(p.z*2.,p.y);
       float source=grain(vec2(floor(plane.x*.5),floor(plane.y/2.9))).y;
       base=mix(base,vec3(1.,.826,.531),.871*source);
       luma*=1.016+.52*source*source;
     }
     if(p.y>28.&&abs(N.y)>.61)luma*=.471;
     if(nav||forward){
       float push=nav?1.084:1.156;
       luma=mix(luma,push+scale*.158,.637)*(.86+.23*bright);
       base=base*vec3(.972,1.056,1.117)+vec3(.055,.124,.147)*(.546+.466*scale);
     }
    }
  }
  #endif
  #ifdef INTERIOR
  if(kind<4.5)luma*=.945;
  #endif
  if(kind>4.5&&kind<5.5){
    vec2 a=grain(p.xy*vec2(12.,6.6)-vec2(0.,tick*2.)).rg;
    float coal=grain(p.xy*vec2(16.4,19.34)+1.14*a.xy-vec2(.21*tick,tick*1.44)).r;
    luma*=.344+.356*a.y+.737*coal;
    base=mix(vec3(.251,.032,.005),base,smoothstep(.121,.632,coal+.226*a.x));
    base.g+=pow(coal,3.)*.31;
    if(kind>5.1)luma*=.927;
   luma*=1.+1.019*smoothstep(13.,63.,distance(w,cameraPosition));
   base.g+=smoothstep(12.,118.,distance(w,cameraPosition))*.108;
  }
  lit=mix(base*vec3(.07,.11,.19),pow(base,vec3(1.53))*luma,powerOn);
  #if !defined(CRAFT) && !defined(INTERIOR)
  if(kind>=3.&&kind<4.5&&powerOn<1.){
    vec2 glass=p.xy*vec2(3.67,3.02);
    vec3 shade=grain(glass+vec2(.51,.67)*p.z).rgb;
    float sky=smoothstep(-.18,.56,reflect(-V,N).y);
    float smudge=grain(glass*4.71+shade.xy).y;
    float peak=smoothstep(.54,.84,.48*smudge+.621*shade.r);
    lit=lit*(.68+.32*powerOn)+vec3(.117,.182,.246)*(1.-powerOn)*(.22+.83*sky)*(.43*peak+.76*rim);
  }
  #endif
 }
 #ifdef INTERIOR
 else{
  if(kind>21.5&&kind<22.5){
   vec2 uv=base.rg;
   float id=floor(uv.x*4.)+4.*floor((1.-uv.y)*4.);
   if((id==1.||id==2.||id==8.)&&length(fract(uv*4.)-.5)>.494)discard;
   base=texture2D(folio,uv).rgb;
   if(id==4.)base*=vec3(.73,.781,.849);
   kind=id==2.?41.:1.;
  }
  lit=fittingsLight(N,V,base,xy,kind,powerOn);
  // Warm caustic reflections above the actual free surface. Their
  // intensity falls with distance from the water and local power.
  float rise=p.y-waterLine;
  if(rise>-.15&&rise<3.22&&powerOn>.05&&waterLine>1.67&&viewRadius<50.){
   vec2 st=p.xy*vec2(1.74,1.82)+p.z*vec2(.83,.576);
   vec2 a=grain(st*1.41-vec2(tick*.54,tick*.382)).rg-.5;
   vec2 b=grain(st*2.93+1.34*a+vec2(tick*.23,-tick*.393)).br-.5;
   float crest=1.-smoothstep(.0,.105,abs(a.y+.582*b.x));
   float second=1.-smoothstep(.0,.152,abs(b.y+.637*a.x));
   vec3 shine=vec3(.354,.278,.169)*pow(crest,2.)+vec3(.097,.139,.153)*pow(second,3.);
   float bounce=smoothstep(3.22,.025,rise)*powerOn*(1.-smoothstep(18.,50.,viewRadius));
   lit+=(shine*(.19+.867*crest*second+.478*a.x)+vec3(.017,.021,.023))*bounce;
  }
 }
 #else
 else if(kind>.5){
  float f=.62+.24*N.y+.14*key;
  vec2 lamp=vec2(mod(p.x+2.1,4.2)-2.1,mod(p.z+1.5,3.)-1.5);
  float glow=.5+.55*exp(-.45*dot(lamp,lamp));
  lit=base*(vec3(.1,.14,.22)+vec3(1.6,1.13,.77)*powerOn*glow*f);
 }else{
  lit=exterior(N,V,kind,base,xy,key,rim,powerOn);
 }
 #endif
 #ifdef OPEN
 if(band<.253){
  float rim=1.-smoothstep(.102,.217,band);
  lit=mix(lit,vec3(.716,.496,.247)*(.37+.63*powerOn),rim);
 }
 #endif
 #ifdef SEAM
 {
  // Bared plating, a bruised crease and the empty rivet holes are
  // separate from the genuine geometric opening between the two rows.
  float d=abs(cutEdge.x);
  if(d>16.)discard;
  float k=cutEdge.z*cutEdge.y;
  vec3 g=grain(p.xy*vec2(153.,217.)+p.z*636.).rgb;
  vec3 rough=grain(p.xy*vec2(371.,556.)+601.*p.z).rgb;
  vec2 planish=grain(p.xy*vec2(33.,221.)+p.z*61.).rg;
  vec3 facet=normalize(N+.217*(g-.5)+.133*(rough-.5));
  float rel=dot(facet,normalize(vec3(-.43,.8,.49)));
  float gleam=pow(max(.0,dot(facet,normalize(V+normalize(vec3(-.35,.84,.39))))),13.);
  float cold=pow(max(.0,dot(facet,normalize(V+normalize(vec3(-.84,.21,.493))))),21.);
  float raw=1.-smoothstep(.005,.009+.023*g.x+.024*planish.x,d+.017*(rough.y-.43));
  float exposed=raw*k;
  vec3 steel=vec3(.64,.81,.834)*(.216+.35*max(0.,rel)+.37*g.g+.28*rough.x+1.46*gleam+.622*cold);
  float scuff=(1.-smoothstep(.04,.299,d))*(.46+.64*g.b);
  lit*=1.-k*.471*scuff;
  lit=mix(lit,steel,clamp(exposed,0.,.984));
  if(d>4.15)lit=mix(vec3(.113,.164,.173),steel,(.634+.912*g.g)*k);
  if(d>7.5){
    float face=smoothstep(-.31,.53,cutEdge.y);
    vec3 cap=vec3(.352,.109,.058)*(.32+.321*rel+.62*g.y+.483*rough.x);
    cap*=.438+.577*face;
    lit=cap+vec3(.872,1.22,1.34)*face*(gleam+.417*cold+.043);
    lit+=vec3(.41,.552,.563)*pow(max(.0,g.b+.173*rough.y),7.)*face;
  }
  if(d>6.&&d<7.5){
    // The eye sees the backing through a real gap. Project that ray
    // onto the shell so the dark frame leaves with the plate at a cut.
    vec3 ray=hullEye-p;
    if(mirror<.5&&ray.z>.0){
      float lip=p.x+ray.x*min(1.,(cutEdge.w+.32)/ray.z);
      if(lip>reveal&&lip<endCut)discard;
    }
    lit=vec3(.003,.008,.009);
    // Parallax from the short web, its flange and the lamp on the
    // inboard side of the frames. The direct light has a small guard.
    vec2 view=ray.xy/max(.117,ray.z);
    float frame=abs(fract((p.x+view.x*.257)*1.17+.18)-.5);
    float flange=1.-smoothstep(.038,.044,frame);
    float web=1.-smoothstep(.018,.023,abs(fract((p.x+view.x*.161)*1.17+.18)-.5));
    vec2 rear=vec2(fract((p.x-.143)*.64)-.5,p.y-3.084);
    float lamp=exp(-length(rear*vec2(7.3,5.6)));
    float bulb=1.-smoothstep(.008,.014,length(rear*vec2(1.,.471)));
    float screen=1.-.65*step(.62,cos(rear.y*388.));
    float streak=pow(max(.0,cos(10.75*p.x-2.65)),21.);
    float side=exp(-171.*abs(frame-.045));
    vec3 gold=vec3(1.24,.684,.317)*powerOn;
    float back=.14*lamp+.026*streak+1.726*bulb*screen+.073*exp(-abs(rear.y+.081)*82.);
    back*=.58+.397*rough.r+.21*g.y;
    lit=vec3(.002,.009,.011)+gold*back*(1.-.96*max(flange,web));
    lit+=gold*(.069*web+.29*side)*(.294+.55*lamp+.49*rough.y);
    lit+=vec3(.026,.062,.067)*flange*(.42+.67*g.y);
  }
 }
 #endif
 if(wet>.0){
  vec2 a=p.xy+p.z*vec2(.45,.56);
  vec2 wave=grain(a*1.8-tick*vec2(.39,.32)).xz;
  float g=grain(a*vec2(2.2,4.2)+wave*.76+tick*vec2(.51,.3)).r;
  float pool=dot(lit,vec3(.2989,.587,.114));
  vec3 submerged=lit*vec3(.24,.474,.529)+pool*vec3(.097,.426,.804);
  submerged+=vec3(.003,.094,.159)*(.69+g*.38);
  submerged+=vec3(.032,.21,.289)*pow(g,4.)*exp(-.35*wet);
  lit=mix(lit,submerged,smoothstep(.0,.13,wet));
 }
 if(deep>0.){
  lit=mix(lit,vec3(.008,.045,.068),1.-exp(-deep*.019-deep*deep*.00047));
  if(eye.y>=seaLevel&&deep>13.){
   float mask=smoothstep(13.,57.,deep);
   if(mask>grain(gl_FragCoord.xy).x)discard;
  }
 }
 #if !defined(INTERIOR) && !defined(SPINE) && !defined(CRAFT)
 if(lensLevel<.0&&waterLens.w>.0){
   float travel=length(eye-w);
   float water=(1.-smoothstep(-.207,0.,lensLevel))*waterLens.w;
   // The low cold light is concentrated at folds in the ripples.
   // Two independent wave trains distort the field. Attenuate the net
   // with depth, path length and shadow close to the ice face.
   vec2 path=p.xy*vec2(.462,.82)+vec2(.17,.328)*p.z;
   vec3 adv=grain(path*.781+vec2(.13,-.27)*tick).xyz-.5;
   vec3 pool=grain(path*1.37+vec2(.33,.17)*tick+.418*adv.xz).rgb-.5;
   vec3 focus=grain(path*1.97-.89*pool.gb+adv.xy+vec2(.276,-.18)*tick).brg-.5;
   vec3 small=grain(path*4.116-.37*pool.zx+.776*adv.xy+vec2(.16,-.319)*tick).rgb-.5;
   vec2 field=vec2(pool.x-.451*adv.b,adv.x+.6*pool.z)+.386*focus.rg+.078*small.bg;
   vec2 fold=1.-smoothstep(vec2(.001),vec2(.057,.085)+fwidth(field),abs(field));
   float shafts=(.72*fold.y*fold.x+.516*fold.x+.37*fold.y+.38*max(.0,focus.y));
   shafts*=exp(-.084*max(0.,deep)-.046*travel)*(.39+.569*smoothstep(-.4,.233,pool.g));
   shafts*=.29+.71*smoothstep(18.,28.,distance(w.xz,iceAt));
   vec3 deepBlue=vec3(.009,.067,.101);
   vec3 scatter=vec3(.327,.619,.741)+vec3(.557,.302,.212)*exp(-travel*.14);
   vec3 wetSteel=lit*scatter*1.31;
   float rustMix=1.;
   #ifdef SEAM
    rustMix=step(abs(cutEdge.x),4.1)*(1.-cutEdge.y*cutEdge.z*(1.-smoothstep(.005,.077,abs(cutEdge.x))));
   #endif
   // Mineral undercoat showing through the new red anti-fouling paint.
   // Only the area under mechanical pressure has long scores or bare metal.
   vec4 bed=grain(p.xy*vec2(3.4,4.029));
   vec3 enamel=grain(p.xy*vec2(18.6,17.2)+1.13*bed.zy).rgb;
   vec3 scales=grain(p.xy*vec2(56.9,94.)+.56*enamel.zx).rgb;
   vec2 grit=grain(p.xy*vec2(206.,136.)+1.323*scales.rg).rg;
   vec2 chip=grain(p.xy*vec2(373.,247.)+.7*grit).rg;
   float pits=smoothstep(.681,.891,chip.y*scales.z+.27*grit.x);
   float runs=grain(p.xy*vec2(41.,7.41)+.56*bed.rb+.404*enamel.rg).b;
   float fleck=smoothstep(.631,.813,.47*enamel.y+.33*scales.y+.21*bed.x+.13*chip.r);
   float wet=.509+.127*grit.y+.065*runs+.113*scales.x+.26*enamel.z+.294*bed.r;
   vec3 detail=vec3(.336,.067,.029)*(.502+.741*key+.218*bed.y+.173*enamel.r);
   vec3 glare=normalize(vec3(.13,.83,.45));
   vec3 facet=normalize(N+.197*vec3(chip-.5,(grit.x-.547))+.14*(scales-.5));
   float strip=pow(max(0.,dot(normalize(glare+V),facet)),24.);
   float scratch=smoothstep(.69,.93,.403*grit.x+.497*scales.g+.39*scales.y*runs);
   float crush=exp(-3.09*abs(p.y-3.278+.319*scales.x))*(1.-smoothstep(2.,11.,abs(p.x-contactPoint.x)));
   float streak=pow(max(.0,.512*runs+.237*grit.g+.213*chip.x+.262*enamel.z),9.);
   float haze=exp(-.551*abs(p.y-3.39));
   float scoring=grain(vec2(3.9*p.x,241.*p.y+2.784*enamel.x)).b;
   float defects=pits*.424+scratch*crush*.814+.31*haze*streak+.44*crush*pow(max(.0,scoring),6.);
   vec3 red=detail*wet+vec3(.316,.743,.814)*(defects+.194*strip);
   red=mix(red,vec3(.066,.106,.121),fleck*.536);
   float forward=max(0.,-dot(N,normalize(vec3(.54,-1.,-.36))));
   wetSteel+=red*rustMix*exp(-.091*abs(p.y-3.263))*(.58+.52*forward);
   wetSteel+=vec3(.058,.152,.173)*(strip*.997+shafts)*rustMix;
   float bounce=.56+.44*dot(N,normalize(vec3(-.85,.49,.25)));
   wetSteel+=vec3(.143,.662,.649)*bounce*bounce*(.11+.66*streak+.332*shafts)*rustMix;
   wetSteel+=vec3(.207,.452,.541)*pow(max(.0,.526*chip.y+.606*grit.g),13.)*haze*rustMix;
   wetSteel*=.862+.352*grit.x;
   wetSteel+=vec3(.016,.105,.118)*pow(clamp(1.-abs(dot(N,V)),0.,1.),3.);
   wetSteel*=.911+.42*shafts+.105*wet;
   #ifdef SEAM
   // The ice strips paint in the direction of travel and rolls out a
   // bright steel burr. Let its specular follow the deformed plate.
   float edge=abs(cutEdge.x);
   float pressure=cutEdge.z*smoothstep(.0,.76,cutEdge.y);
   float bright=pow(max(0.,dot(facet,normalize(V+vec3(-.893,.362,.277)))),18.);
   float glint=pow(max(0.,dot(facet,normalize(V+vec3(-.69,-.47,.51)))),25.);
   float rake=pow(max(.0,dot(facet,normalize(vec3(-.83,.63,.39)))),2.);
   float grainLight=.33*grit.x+.41*chip.y+.27*scales.x;
   vec3 iceLight=vec3(.669,.829,.902);
   if(edge<5.){
     float lap=1.-smoothstep(.004,.011+min(.017,fwidth(edge)),edge);
     float trim=1.-smoothstep(.001,.006+min(.014,fwidth(edge)),abs(cutEdge.x-.014));
     float lip=smoothstep(4.1,4.2,edge);
     float dist=mix(edge,.0,lip);
     float line=p.y-.091*p.x+.005*sin(9.4*p.x)+.021*bed.r;
     vec3 g1=grain(vec2(5.2*p.x,line*181.)+.15*enamel.yz).rgb;
     vec3 g2=grain(vec2(p.x*21.6,line*623.)+.315*grit).rgb;
     float score=dot(g1,vec3(.27,.31,.37))+.33*g2.g+.253*chip.y;
     float tooth=.48*enamel.r+.24*scales.g+.26*chip.r+.088*grit.g;
     float contact=smoothstep(.28,.718,bed.r+.62*enamel.r);
     float furrow=smoothstep(.729,1.121,score)*contact;
     float body=exp(-4.08*dist)*(.38+.68*enamel.b);
     float abrasion=1.-smoothstep(.011,.032,dist-.086*tooth-.044*g1.g-.019*scales.z);
     float chipOff=smoothstep(.519,.768,.821*tooth+.36*score-.58*dist);
     float peeled=pressure*clamp(body*furrow+abrasion*chipOff+
           (1.-smoothstep(.017,.043+tooth*.059,dist))+.771*lip,.0,1.);
     float depth=mix(1.,.132,smoothstep(4.26,4.78,edge));
     float keyLight=.07+.65*rake+.337*max(.0,facet.y)+.84*bright+.57*glint;
     vec3 roughSteel=mix(vec3(.117,.182,.201),iceLight,clamp(.076+grainLight,.0,1.));
     vec3 shear=roughSteel*(.195+keyLight+.82*furrow+1.79*bright+.46*lip)*depth;
     wetSteel*=.66+.381*grainLight+.145*rake;
     wetSteel*=1.-.68*body*pressure;
     wetSteel+=iceLight*(.38*rake+.23*glint+.43*bright)*(.41+grainLight)*(.35+.85*body);
     wetSteel*=1.-.78*lap*(1.-pressure);
     wetSteel+=vec3(.132,.159,.161)*trim*(1.-pressure)*(.56+grainLight);
     wetSteel=mix(wetSteel,shear,peeled);
     wetSteel+=iceLight*(.12+.73*bright+.49*glint)*smoothstep(.81,1.24,score)*pressure*body;
     wetSteel+=vec3(.163,.019,.004)*(.36+grainLight)*smoothstep(.093,.46,dist)*(1.-smoothstep(.57,1.41,dist))*pressure;
   }else if(edge>9.5){
     float radius=cutEdge.y;
     float depth=smoothstep(.39,.80,radius);
     float glimmer=(.174+.36*grainLight+.77*glint+.8*rake+bright)*smoothstep(.02,.23,radius)*(.53+.47*max(.0,facet.y));
     wetSteel=mix(iceLight*glimmer+vec3(.038,.062,.066),vec3(.002,.006,.007),depth);
   }else if(edge>7.5){
     float pin=1.-smoothstep(-.22,.05,cutEdge.y);
     vec3 pinMetal=mix(vec3(.048,.077,.092),vec3(.208,.083,.041),1.-pin);
     wetSteel=mix(wetSteel*.684,pinMetal*(.52+grainLight)*(.57+.79*max(.0,facet.y)),.59);
     wetSteel+=iceLight*(.46*rake+.394*glint+.68*bright)*(grainLight+.59);
     wetSteel+=iceLight*pin*(.095+.327*grainLight+.516*glint);
   }else{
     wetSteel*=vec3(1.48,.975,.627);
   }
   #endif
   lit=mix(lit,mix(deepBlue,wetSteel,exp(-.035*travel)),water);
 }
 #endif
 gl_FragColor=vec4(lit,1.);
}`
