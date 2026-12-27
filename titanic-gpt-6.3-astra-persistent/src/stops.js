// Sight lines in ship coordinates. The safe side of the section is +z.
export const stops=[
 ['Grand Staircase','B–A',39.32,25.007,-2.428,-.021,.007,10.894],
 ['First-class dining saloon','D',18.3,18.09,-2.1,.095,.062,6.34],
 ['A cup of tea','D',17.92,17.51,-1.04,.228,.36,.429],
 ['Reading & writing room','A',24.31,26.617,-2.174,-.18,.078,5.54],
 ['First-class lounge','A',-6.49,26.59,-2.612,.214,.068,5.706],
 ['Smoking room','A',-51.58,26.59,-2.739,.201,.099,5.579],
 ['Café Parisien','B',-61.591,23.887,-2.151,-.282,.082,5.45],
 ['Parlour suite','B',49.8,24.08,-2.24,.065,.054,6.24],
 ['Second-class library','C',-70.79,21.349,-2.198,-.237,.125,5.122],
 ['Turkish baths','F',33.09,12.71,-2.96,.205,.097,5.206],
 ['Swimming bath','F',55.027,12.729,-2.728,-.638,.160,5.15],
 ['Third-class bunks','G',83.43,11.19,-3.31,-.051,.049,3.917],
 ['Post office','G',78.301,10.978,-1.94,-.152,.117,4.176],
 ['Forward cargo hold','Hold',97.41,4.863,-.077,-.625,.136,13.085],
 ['Boiler room 6','Tank top',67.5,6.2,-2.21,-.12,.087,17.8],
 ['Reciprocating engines','Tank top',-32.5,7.25,-2.03,.19,.115,20.02],
 ['Wheelhouse','Boat',71.27,29.468,-1.211,.021,.061,4.069],
 ['Reception hall','D',39.41,17.95,-1.7,.157,.067,6.59],
 ['Mail hold','Orlop',83.61,8.482,-1.572,.361,.124,4.213],
 ['Forecastle','Bow',114.82,26.575,0,-1.477,.201,10.206],
 ['Hold No. 3','Tank top',81.615,2.829,1.125,.156,.099,6.811],
 ['First-class stateroom','B',16.744,23.845,-2.35,.104,.073,6.237],
 ['Twin cabin','C',9.0,21.065,-2.457,-.095,.065,5.867],
 ['Chart room','Boat',65.649,29.514,-2.111,-.118,.255,3.614],
 ['Low-pressure turbine','Tank top',-51.859,6.169,-2.18,-.131,.136,17.233],
 ['Electric engine room','Tank top',-70.077,6.425,-2.284,.151,.155,19.335],
 ['Shaft tunnel','Tank top',-87.52,4.051,-.584,-.471,.106,8.774]
]
export const stopPose=i=>stops[i].slice(2)
// Keep the phone inside the davits. A wider lens frames both dials
// without backing out through a launch.
export const bridgeLens=aspect=>Math.min(1,aspect/.81)
export function roomPose(i,aspect){
 const p=stopPose(i),deck=stops[i][1]
 let width=1.22/aspect
 if(deck==='Bow')width=Math.min(1.267,width)
 if(deck==='A')p[4]=Math.asin(Math.sin(p[4])/Math.max(1,width))
 if(deck==='Boat'){
   width=1.443/aspect*bridgeLens(aspect)
   p[4]=Math.asin(Math.sin(p[4])/Math.max(1,width))
 }
 p[5]*=Math.max(1,width)
 return p
}
