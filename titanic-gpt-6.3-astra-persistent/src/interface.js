// Position on the lens of the moving air-water interface. Below the
// meniscus, use actual submerged geometry. Above it, retain the reflected
// surface. All passes sample the same curve, including the final refraction.
export const waterline=`
uniform vec4 waterLens;
float meniscus(){
 float y=waterLens.x;
 if(abs(y)>.713||waterLens.w<.5)return y;
 vec2 p=gl_FragCoord.xy*waterLens.y;
 float t=waterLens.z;
 // Long swell and short wind ripples at the camera port. Shorter
 // wavelengths propagate more slowly. The folds stay continuous in time.
 float a=sin(p.x*4.711+t*1.927+sin(p.x*2.13-t*1.81)*.59+1.44);
 float b=sin(p.x*13.71-t*3.126+a*.77);
 float c=sin(p.x*31.71-t*4.953+b*1.22);
 float d=sin(p.x*84.311+t*8.346+c*1.31);
 return p.y-.5+y+.052*a+.0122*b+.0044*c+.0017*d;
}
`

// Match the frame offsets and counter in plan.width. Both above and
// below the waterline, a crushed face or trail of bubbles can cross
// from the shoulder to the narrower afterbody in a single simulation.
export const shellSurface=`
 float hullHalfWidth(float x,float y){
   float u=clamp(abs(x)/134.55,0.,1.);
   float bilge=sqrt(max(0.,1.-pow(1.-clamp(y/5.,0.,1.),2.)));
   float beam=14.1*(x<0.?pow(max(.0,1.-pow(u,3.3)),.58):1.-pow(u,3.43));
   float rake=10.55*smoothstep(8.,20.,y);
   float counter=1.-smoothstep(124.+rake,126.+rake,-x);
   float flare=(1.-.80*smoothstep(58.,132.,x)*(1.-clamp(y/25.,0.,1.)))
               *(1.-.95*smoothstep(64.,126.,-x)*(1.-smoothstep(3.,19.,y)));
   float floorTurn=1.-.45*(1.-smoothstep(0.,9.,y))*smoothstep(42.,120.,abs(x));
   return beam*(.48+.52*bilge)*counter*flare*floorTurn;
 }
`

// Same swept solid as wing.appendage. The pressure field accounts for
// permanent damage. Only the residual elastic displacement is added
// here, so the moving mesh clears the solid between sample points too.
export const wingSurface=`
 float wingWidth(float x,float y){
   if(x< -120.||x> -93.||y<.14||y>12.)return .0;
   float t=clamp((x+116.92)/22.85,0.,1.);
   float d=y-4.36+.29*t,u=2.144+4.42*t,z=5.9436-.938*t;
   float rim=.884+.084*t;
   float slope=clamp((d-.51)/(u+rim-.34),0.,1.);
   float fair=(z+rim-(z-1.74-1.51*t)*slope)
     *smoothstep(-rim-.26,-rim+.096,d)*(1.-smoothstep(u+rim,u+rim+.491,d))
     *smoothstep(-118.41,-116.92,x)*(1.-smoothstep(-94.09,-93.,x));
   float a=abs(y-4.36),r=3.7654;
   float disc=(5.9436+sqrt(max(.0,r*r-a*a)))
     *smoothstep(-119.88,-118.51,x)*(1.-smoothstep(-116.53,-115.13,x))
     *(1.-smoothstep(r-.151,r+.338,a));
   float reach=clamp((-x-109.69)/6.01,0.,1.);
   float strut=(2.57+4.3*reach)*smoothstep(-116.7,-115.68,x)*(1.-smoothstep(-109.34,-108.44,x))
     *(1.-smoothstep(.54,.92,abs(y-2.89-1.48*reach)));
   return max(disc,max(fair,strut));
 }
`
