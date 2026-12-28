# Front Lawn · Level 1

![Defending three lanes with sunflowers and peashooters as the first zombies arrive](readme-preview.jpg)

## Play locally

With Node.js installed, run these commands in this folder.

```sh
npm ci
npm start
```

Open [the lawn](http://127.0.0.1:5177). All game resources load locally. Use Chrome with WebGL 2 and GPU acceleration. The camera and surface detail target desktop hardware.

This level has three lanes. The lawn starts clear of zombies. Choose **Start wave** or plant to send the first zombie through the right hedge. A conehead follows two seconds later. Plants can hit zombies once they cross the lawn edge. Click floating suns, choose a seed and click a free tile. Peashooters attack their row, Sunflowers generate more sun, and Cherry Bombs explode after a short fuse. Each mower can rescue its row once. The wave has 19 enemies.

| Control | Action |
| --- | --- |
| Drag, wheel or pinch | Orbit and zoom |
| P / F | Jump to the Peashooter / Sunflower |
| L / T | Inspect the leaf surface / sunflower petals |
| B / G / Y | Inspect the house / parked mower / tiled roof |
| V | Cycle through character and yard close-ups, then return to the lawn |
| H | Toggle interface |
| M or speaker button | Mute or restore sound |
| R | Reset camera |
| 1, 2, 3 | Select seed |
| Space, Escape | Start, cancel selection, pause or resume |
| Menu | Instructions and restart |

## Cherry Bomb and falls

The 0.85-second fuse starts when you plant the cherries, including on the first move. The explosion lights nearby objects, bends plants and kicks up dirt. A depth-tested volumetric shader draws the fire and smoke. The temporary scorch mark leaves the tile usable.

Cannon-es simulates ten connected rigid bodies per defeated zombie at 120 Hz. A cone can fly off independently. Blast direction and distance determine the initial velocity. Mowers sweep the feet out and pea shots push the upper body back. Contact with the ground triggers sound and debris. Each ragdoll has its own ground plane, so it can overlap plants or other characters without affecting gameplay.

## Sound

The first click or keypress enables Web Audio. The game uses 17 original effects and a looping garden recording generated with the Codex Sound plugin. The two local WAV files play offline. Sounds pan with the camera, pause with the game and respect the saved mute setting.

## Scale and rendering

The 9 m × 4.35 m lawn uses estimated dimensions. Each planting square measures 1 m × 1.45 m. One scene unit equals one metre. Shape and proportion come from the supplied screenshots. Three.js draws the models, terrain, 222,000 grass blades and instanced foliage in real time. Material maps supply fine surface variation. Grass and hedge geometry switch to finer subdivisions within 10 m of the camera target. The head uses a continuous parametric surface and a jaw morph. Lighting uses a sun shadow map, environment reflections, screen-space occlusion and a depth-based focus effect. Counts in the browser's `view.renderer.info.render` reflect submitted main-view triangles plus a screen quad, excluding shadow passes.

## Beyond the lawn

Zoom out or orbit to see the surrounding neighborhood. The distant neighborhood is decorative, using six instanced batches with no gameplay collisions. The view over the picket fence has additional meshes for the gabled cottage, textured branches, trees and layered hills. Foreground houses and trees fade near the camera sightline.

## Botanical detail

The plants use the parametric meshes in `botany.js`. At close range each Sunflower has two whorls of 16 individually shaped petals, 1,040 disc florets in a spiral and a ring of pollen-bearing anthers. The leaf blades and stems have their own curved profiles. The Peashooter skin continues through the rolled lip into the throat. Plant geometry switches to coarser subdivisions for the board view.

The six local plant PNGs are generated with `node tools/grow-maps.js` (Node 22.15+). The color maps contain pigment patterns, the relief maps store tangent-space normals in RGB and roughness in alpha. Thin-surface backlighting and the highlights on the dew use shader approximations.

## House and mowers

The house has 468 overlapping clay tiles, gutters, brickwork, oak panels, brass fittings and blinds behind the glazing. The glass uses one reflection probe of the static yard. Moving actors are excluded. Each mower has a separate chassis and four wheels whose rotation follows the distance travelled.

Run `node tools/yard-maps.js` to regenerate the enamel, machined metal, oak and fired clay maps. The main surfaces use approximately 4–27 texture samples per centimetre before mipmapping. The dimensions and wear are artist estimates.

## Materials

The character and yard meshes are procedural. Surface scans and the sky use [Poly Haven](https://polyhaven.com) CC0 assets stored in assets/. Their original identifiers are poly_wool_herringbone, cotton_jersey, denim_fabric_03, brown_leather, white_planks_clean, brown_mud_leaves_01 (soil), leafy_grass, concrete_wall_008, white_plaster_02, wood_floor_deck and kloofendal_48d_partly_cloudy_puresky (sky).
