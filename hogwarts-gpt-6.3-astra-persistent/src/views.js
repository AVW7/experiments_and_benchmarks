import {locate} from './survey.js'
export const axial=(u,y)=>{const [x,z]=locate(u,0);return [x,y,z]}
export const stops=[
 [600,5.84,267,66.8,'Approach the gates'],
 [327,5.64,142,29.4,'Cross the court'],
 [165,5.38,94,17.8,'Step into the porch'],
 [97,8.79,78.4,11.93,'Enter Great Hall']
]
export const times=[['Sunset','sunset',.61,0],['Night','moon',1,1],['Daylight','sun',0,0]]
export const views=[
 ['Black Lake',[1750,151,1483],[835,29,632],[617,923]],
 ['Boathouse',[1430,-90,946],[1226,-115,806],[1256,813]],
 ['Great Hall',[1011,103,1096],[829,43,835],[800,859]],
 ['Entrance Court',[1065,85,655],[925,15,761],[971,741]],
 ['Grand Staircase',[1286,249,1223],[831,167,707],[838,733]],
 ['Viaduct',[1444,127,850],[1024,19,573],[1177,586]],
 ['Bell Towers',[1420,216,-17],[941,112,315],[961,271]],
 ['Greenhouses',[1188,128,164],[967,13,289],[1041,391]],
 ['Astronomy Tower',[739,338,823],[832,208,424],[835,419]],
 ['Clock Tower',[210,114,728],[565,72,662],[563,662]],
 ['Wooden Bridge',[335,106,1126],[284,-25,658],[315,662]],
 ['Owlery',[61,202,535],[292,133,331],[289,335]],
 ['West Grounds',[-337,305,1006],[722,50,579],[673,390]],
 ['Inside the Hall',[883.60,10.68,796.29],[811.32,25.36,848.81],[861,812],'hall'],
 ['Bridge Passage',[220.8,2.68,659.31],[298,4.07,662.72],[181,662],'bridge'],
 ['Aerial View',[705,1410,575],[705,0,550],[730,624]],
 ['Observatory',[842,239.2,428],[831,241.5,469],[817,345],'observatory'],
 ['Headmaster’s Office',[674,296,746],[808,264,726],[747,688]],
 ['Marble Staircase',[838,123,732],[820,86,742],[916,670],'stairs'],
 ['Great Hall section',[1100,111,941],[832,53,834],null,null,2],
 ['Tower section',[1107,212,1405],[838,148,733],null,null,3],
 ['Viaduct walk',axial(stops[0][0],stops[0][1]),axial(stops[0][2],stops[0][3]),[1311,486],'approach']
]
// One itinerary for the numbered map, menu, keyboard and arrow buttons.
// Bookmark IDs predate the viaduct walk, which is the final mapped stop.
const ids=Array.from(views.keys())
export const route=Object.freeze([...ids.filter(i=>views[i][3]),...ids.filter(i=>!views[i][3])])

// Close views share their parent location's camera, exits and path planner.
// Keep the numbered survey and all existing view links stable.
// Indoor travel uses a distant sightline to pace the approach. Keep its
// direction through the small subject while looking beyond it.
const sightline=(eye,subject,n)=>[eye,eye.map((v,i)=>v+n*(subject[i]-v))]
export const details=[
 ['skiff','Moorings',1,[[1281.15,-149.34,849.3],[1267.83,-158.54,835.19]]],
 ['cliff','Lakeshore',0,[[1123,-151,1121],[1008,-126,1002]]],
 ['stone','Stonework',2,[[874,28,908],[844,29,847]]],
 ['slate','Roof slates',2,[[881,127,964],[845,78,851]]],
 ['torch','Viaduct fire',21,sightline([1311.47,5.76,489.52],[1309.78,5.88,496.53],9)],
 ['table','Candlelight',13,sightline([871.6,8.83,808.71],[870.456,6.86,812.249],12)]
]
