// The viewer, GLB exporter and geometry checks all use the same construction
// order. The sky, lake surface and instanced woodland belong to the renderer.
import {south} from './south.js'
import {north} from './north.js'
import {west} from './west.js'
import {grounds} from './grounds.js'
import {land} from './land.js'
import {staircase} from './stairs.js'
import {rafters} from './rafters.js'
import {resetLights} from './lanterns.js'

export function assemble(){
 resetLights()
 south()
 north()
 west()
 grounds()
 land()
 staircase()
 rafters()
}
