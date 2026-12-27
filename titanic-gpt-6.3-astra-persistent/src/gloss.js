// Finishes for the polished instruments and teak on the Boat Deck.
// The specular terms follow the moving eye and both ceiling lights.
// At a glancing angle the black varnish reflects the window frames.
export const LACQUER=37,GUNMETAL=38,ALLOY=39,NIGHT=40,CARD=41
export const instrumentLight=`
 if(kind>36.5){
   vec3 P=vec3(x,y,p.z);
   vec3 rd=normalize(refl);
   float wood=step(kind,37.5);
   float brass=step(37.51,kind)*step(kind,38.5);
   float bright=step(38.51,kind)*step(kind,39.5);
   float metal=brass+bright;
   vec3 tint=mix(vec3(.979,.873,.701),vec3(1.,.682,.309),brass);
   vec2 grainUv=uv*vec2(114.,3.);
   vec3 undulation=grain(uv*vec2(6.,4.4)).rgb;
   float scratch=grain(grainUv+undulation.xy*.817).r;
   float patina=grain(uv*208.+.803*undulation.xy).g;
   float fibre=grain(grainUv*vec2(.663,4.)+scratch*.51).b;
   float varnish=.654+.257*scratch+.142*fibre+.154*undulation.y;
   vec3 facet=normalize(rd+.032*(undulation-.5)+.013*(scratch-.5));
   float axis=abs(facet.x-.12*facet.z);
   float bands=abs(dot(facet,normalize(vec3(.731,.109,.204))));
   float poles=pow(max(.0,1.-bands),18.);
   float frame=pow(.5+.5*cos(9.4*facet.x-1.4*facet.z+.199*facet.y),17.);
   float sidePanel=pow(.5+.5*cos(11.337*facet.z+2.6*facet.x+.836*facet.y),11.);
   float overhead=smoothstep(-.31,.46,rd.y);
   float roll=exp(-52.*abs(.58*rd.y-.179*rd.z-.066));
   vec3 environment=vec3(.049,.038,.033)+tint*(.354*overhead+.47*roll+.099*pow(abs(facet.y),7.));
   environment+=vec3(.698,.792,.963)*(.137+.671*frame+.395*poles)*smoothstep(.3,.89,abs(rd.z));
   environment+=tint*.31*pow(max(0.,dot(facet,normalize(vec3(.697,.153,.23)))),28.);
   float brightEdge=pow(max(0.,dot(facet,normalize(vec3(-.41,.17,.623)))),73.);
   float coolEdge=pow(max(0.,dot(facet,normalize(vec3(.713,.22,.614)))),41.);
   float attic=pow(max(.0,facet.y),9.);
   float slit=pow(max(.0,1.-abs(facet.x*.29+facet.y*.44-.237)),45.);
   environment+=vec3(1.,.786,.596)*(.646*sidePanel+1.85*brightEdge+1.09*attic+.986*slit);
   environment+=vec3(.484,.641,.942)*coolEdge;
   float flash=.0,reach=.0;
   for(int k=0;k<2;k++){
     float loc=(k==0?-1.:1.)*.5*spacing;
     vec3 delta=vec3(loc-P.x,h-.36-y,-min(deep*.48,2.16)-P.z);
     if(reading.w>.0&&k==0)delta=reading.xyz-P;
     float amount=dot(delta,delta);
     vec3 direction=delta*inversesqrt(amount+.00001);
     float gloss=max(0.,dot(facet,direction));
     float star=pow(gloss,224.)*3.78+pow(gloss,39.)*.534;
     flash+=star*shade/(.66+.36*amount);
     reach+=max(0.,dot(direction,N))/(.71+.27*amount);
   }
   if(kind>40.5){
     // Cream enamel faces with a convex window and a faint lamp ghost.
     vec3 card=rgb*vec3(1.193,1.125,1.048);
     vec3 fill=vec3(.13,.168,.192)+vec3(1.,.813,.595)*(.452+.28*shade+.08*reach)*powerLight;
     result=card*fill*occl+(.036*environment+.086*flash)*powerLight;
   }else if(kind>39.5){
     // The steering station is looking into an unlit sky.
     vec2 focal=-V.xy*91.;
     vec2 sparkle=fract(focal)-.5;
     vec2 slope=grain(floor(focal)+vec2(.56,.36)).rg;
     float dotStar=(1.-smoothstep(.041,.122,length(sparkle)))*smoothstep(.741,.923,slope.x);
     vec3 skylight=mix(vec3(.018,.033,.056),vec3(.092,.15,.211),exp(-14.*abs(V.y+.04)));
     skylight+=vec3(.83,.877,1.12)*dotStar*(.44+.84*slope.y)*smoothstep(-.026,.17,-V.y);
     result=skylight+environment*.031*powerLight+tint*.141*flash*powerLight;
   }else{
     float rise=.14+.86*powerLight;
     float sheen=.102+.203*edge+.432*metal;
     float spin=.605+.671*patina*.53+.262*fibre;
     vec3 paint=rgb*varnish*(.926+.08*metal);
     if(wood>.5)paint*=vec3(1.24,.871,.731);
     if(brass>.5)paint*=vec3(.843,.789,.65);
     if(bright>.5)tint=mix(tint,normalize(rgb),.64)*.784;
     vec3 lit=skyLight*.475+full*(.966+.066*wood)*powerLight;
     vec3 base=paint*(lit+vec3(1.,.69,.416)*reach*.34*powerLight);
     vec3 polished=tint*environment*sheen*(.744+.256*shade)*spin;
     result=(base+polished*rise)*occl+vec3(1.,.811,.623)*flash*rise*(.893+.22*metal);
     result+=vec3(.29,.392,.466)*edge*(.121+.237*metal);
   }
 }
`
