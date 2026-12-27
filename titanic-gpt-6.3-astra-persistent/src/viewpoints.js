import {stops,roomPose} from './stops.js'
import {smooth,mix,WL} from './plan.js'
import {localPoint} from './contact.js'

// A lens on deck has an eye position and a target in the ship frame.
// Change field of view on a phone without backing the eye through walls.
function look(eye,target){
 const [x,y,z]=eye.map((v,i)=>v-target[i]),r=Math.hypot(x,y,z)
 return [...target,Math.atan2(x,z),Math.asin(y/r),r]
}
const deck=[
 ['Stern rail','Poop deck',[-121.6,26.13,-3.92],[-132.03,24.88,-.09]],
 ['Boat deck','Starboard',[-13.46,30.11,10.97],[21.6,30.28,10.12]],
 ['Crow’s nest','Foremast',[92.76,39.33,.36],[118.6,27.32,.26]],
 ['Forward well deck','Starboard',[89.77,23.095,5.621],[95.51,23.41,11.87]],
 ['Over the funnels','Looking forward',[-95,64.2,22],[13,32.6,2.1]],
 ['Stern & propellers','Port quarter',[-180,16.1,-45],[-111.38,19.67,0]]
]
export const cameras=[...stops,...deck.map(([name,d,eye,target])=>[name,d,...look(eye,target)])]
export const exposed=i=>i===19||i>=stops.length
export const cameraPose=(i,aspect)=>i<stops.length?roomPose(i,aspect):cameras[i].slice(2)
export const slug=name=>name.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
// Midpoint in playback seconds, destination and travel time. A passage
// straddles its midpoint. Endpoints belong to the same physical instant,
// even when carrying the camera between the moving halves of the ship.
export const sequence=[
 [0,'story',0],
 [1.37,19,2.47],             // over the bow winches
 [4.39,'story',2.34],        // clear of the rail before contact
 [10.76,'tour',1.4],         // follow the same plate into the hold
 [18.11,20,1.42],
 [20.61,12,1.68],            // mail room and third class
 [22.83,11,1.47],
 [25.21,2,2.72],             // teacup, saloon and spill over the bulkhead
 [28.07,1,2.09],
 [30.51,'spill',2.16],        // the first waterfall over the bulkhead
 [33.59,0,1.76],             // the staircase before the sea reaches it
 [36.07,15,2.32],
 [38.85,4,1.99],             // lounge, then reveal the whole section
 [41.48,'section',2.22],
 [43.79,'story',1.54],
 [47.13,16,2.74],            // wheelhouse and chart table
 [50.04,23,1.65],
 [52.48,7,2.01],             // suite, return to the saloon
 [55.19,1,2.12],
 [58.08,0,1.93],             // stay for the staircase flooding
 [64.66,'story',2.43],
 [67.52,31,2.38],            // above the funnels as the water crosses the deck
 [71.29,'boats',2.61],
 [75.37,'story',2.46],
 [79.29,32,3.48],            // around the counter as the screws rise
 [84.09,'story',3.72],
 [91.26,'profile',3.82],     // the stern tips upright
 [97.91,'swell',3.55],
 [102.36,'story',2.66]
]
export const sceneIndex=t=>sequence.findLastIndex(([start])=>start<=Math.max(0,t))
export function tourAt(t){
 const index=sceneIndex(t)
 const i=t>=sequence[index][0]+sequence[index][2]/2?index+1:index
 if(i>0&&i<sequence.length){
   const [mid,,span]=sequence[i]
   const progress=.5+(t-mid)/span
   if(progress>=0&&progress<1)return {t,index,from:i-1,to:i,u:progress}
 }
 return {t,index,from:index,to:index,u:1}
}
export const highlights=[
 ['cinematic','Cinematic','Automatic tour · 1:45'],
 ['story','Voyage camera','Follow the ship'],
 ['broadside','Whole ship','Starboard side'],
 [19,'Bow rail','Forecastle'],
 [0,'Grand Staircase','A & B decks'],
 [16,'Bridge','Wheelhouse'],
 [27,'Stern rail','Poop deck'],
 [28,'Boat deck','Starboard'],
 [1,'First-class dining saloon','D deck'],
 [29,'Crow’s nest','Foremast'],
 [15,'Engine room','Reciprocating engines'],
 ['boats','From the lifeboats','Sea level'],
 [30,'Forward well deck','Beside the ice'],
 [31,'Over the funnels','Looking forward'],
 [32,'Stern & propellers','Port quarter'],
 ['tour','Flooding tour','Cutaway camera']
]
// Horizon-level camera near the boats. Follow the last visible
// portion of the hull as the two sides separate.
export function seaSeat(s,aspect){
 const end=s.sim.sunk?smooth(85,110,s.t):0
 const lift=s.sim.sunk?smooth(85,100,s.t)*(1-smooth(105,110.2,s.t)):0
 const width=Math.max(1,1.37/aspect)
 const eye=[-50+18*end,WL+1.65+.14*Math.cos(.6*s.t),76+28*lift+55*(width-1)]
 const focus=[mix(-4,27,end)-31*lift,18+12*lift-7*end,0]
 return look(eye,focus)
}
export function carry(p,s,body){
 const cs=Math.cos(body.angle),sn=Math.sin(body.angle)
 const map=(x,y,z)=>localPoint(cs*x-sn*y+body.offset,sn*x+cs*y+body.shift,z,s.contact)
 const [x,y,z,a,e,r]=p
 const eye=map(x+r*Math.cos(e)*Math.sin(a),y+r*Math.sin(e),z+r*Math.cos(e)*Math.cos(a))
 return look(eye,map(x,y,z))
}
