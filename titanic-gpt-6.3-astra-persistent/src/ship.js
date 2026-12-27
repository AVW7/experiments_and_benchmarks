import {forecastle} from './forecastle.js'
import {uniforms} from './kit.js'
import {topsides} from './topsides.js'
import {buildHull} from './hull.js'
import {interiors} from './interior.js'
import {shellDamage} from './damage.js'
import {sectionEdge} from './section.js'
import {undercurrent} from './entrainment.js'
import {visitors} from './visitors.js'
import {stern} from './stern.js'
import {boats} from './boats.js'
import {rigging} from './rigging.js'
export function ship(group){
 buildHull(group)
 const cranes=topsides(group)
 const forward=forecastle(group),updateRig=rigging(group)
 stern(group)
 const updateCurrent=undercurrent(group),updateBoats=boats(group),updateInside=interiors(group),updateEdge=sectionEdge(group),updateTears=shellDamage(group),updateVisitors=visitors(group)
 function update(state,camera,rig,quality,force){
  forward(uniforms.hullEye.value);cranes(uniforms.hullEye.value)
  updateRig(state)
  updateBoats(state,camera);updateEdge();updateTears(state);updateCurrent(state,camera);updateVisitors(state)
  updateInside(state,camera,rig,quality,force)
 }
 update.busy=updateInside.busy
 update.prepare=updateInside.prepare
 return update
}
