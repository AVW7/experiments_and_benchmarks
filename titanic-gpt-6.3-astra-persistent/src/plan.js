// Metres. x forward, y from keel, z starboard. The origin is half way
// between the ends of the overhangs, not midway between perpendiculars.
export const WL=10.54, L=134.55, D=[1.6,6.43,8.87,11.3,13.89,16.63,19.83,22.57,25.31,28.21]
export const deckName=['Tank top','Orlop','G','F','E','D','C','B','A','Boat']
export const letters='ABCDEFGHJKLMNOP'
const lengths=[46,45,51,51,54,57,57,57,60,36,69,57,63,54,57,36]
export const X=[L]
for(let i=0;i<15;i++) X.push(X[i]-lengths[i]*.3048)
X.push(-L) // includes the stern counter
export const names=['Forepeak','Hold No. 1','Hold No. 2','Hold No. 3','Boiler room 6','Boiler room 5','Boiler room 4','Boiler room 3','Boiler room 2','Boiler room 1','Reciprocating engines','Turbine room','Electric plant','Refrigerated hold','Aft cargo hold','Afterpeak']
export const center=i=>(X[i]+X[i+1])/2
export const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const sheer=x=>x>0?3.96*(x/L)**2.65:1.53*(-x/L)**2.5
export const deckY=(d,x)=>D[d]+sheer(x)*(d>=7&&Math.abs(x)<95?.18:1)
export const sill=i=>deckY(i<=2||i>=10?5:4,X[i])
export const compartment=x=>clamp(X.findIndex(v=>x>=v)-1,0,15)
export const beam=x=>x>=0?14.1*clamp(1-(x/L)**3.43):14.1*Math.pow(clamp(1-(-x/L)**3.3),.58)
export function width(x,y){
  const bilge=Math.sqrt(Math.max(0,1-(1-clamp(y/5.0))**2))
  const counter=x<0?1-smooth(124+10.55*smooth(8,20,y),126+10.55*smooth(8,20,y),-x):1
  const foot=smooth(0,9,y)
  const flare=(1-.80*smooth(58,132,x)*(1-clamp(y/25)))*(1-.95*smooth(64,126,-x)*(1-smooth(3,19,y)))
  return beam(x)*(.48+.52*bilge)*counter*flare*(1-.45*(1-foot)*smooth(42,120,Math.abs(x)))
}
