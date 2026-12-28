# Hogwarts Castle

[![The castle and the viaduct from the Black Lake](Hogwarts.jpg)](Hogwarts.html)

Select [Hogwarts.html](Hogwarts.html) on GitHub, choose **Download raw file**, then open the saved file in a browser with WebGL 2 and hardware acceleration. It runs offline with all geometry generators, images, shaders, fonts and controls included.

Press **→** to fly to the next viewpoint, **M** to open the map or **L** to change the light. [View the architectural sheet](Hogwarts-plan.png) for a plan, elevation and section.

The links below work after you run `npm start` in this folder. Try [Black Lake](http://127.0.0.1:4627/), [moonlight](http://127.0.0.1:4627/?light=1) or the [viaduct walk](http://127.0.0.1:4627/?v=21).

Press **?** or select the information button for six close-ups. Try the [moorings](http://127.0.0.1:4627/?detail=skiff), [lakeshore](http://127.0.0.1:4627/?detail=cliff), [Great Hall stonework](http://127.0.0.1:4627/?detail=stone), [roof slates](http://127.0.0.1:4627/?detail=slate), [viaduct fire](http://127.0.0.1:4627/?detail=torch&light=1) and [candlelit tables](http://127.0.0.1:4627/?detail=table). The buttons work offline and use the same continuous camera as the map.

## Exploring

For recording, open the [tour with controls hidden](http://127.0.0.1:4627/?quality=native&hide) or press H in the viewer. Start at Black Lake with R and tap → for each shot. The buttons and keyboard follow the same 22 numbered stops, with the 20 map views followed by the Great Hall and tower sections. The last stop holds until you choose another view. Press R to restart or ← to go back.

The camera pulls back, travels over the castle and eases into the next location. Separate taps during a flight queue the stops in order. Holding the arrow counts once. Drag, scroll, pinch or press Escape to take control and clear the queue without losing your place. Selecting a destination from the menu or map redirects the camera immediately. The doorway button opens an optional passage. Double-clicking glides toward a detail.

Press **?** to change image quality. **Native** keeps the same resolution throughout a flight and simplifies some effects in motion. [Full detail](http://127.0.0.1:4627/?quality=full&hide) keeps all effects at their highest settings for recording, with a lower frame rate. [Fast](http://127.0.0.1:4627/?quality=fast) lowers resolution in motion for less powerful graphics hardware.

| Action | Control |
| --- | --- |
| Orbit all the way around the model | Left-drag or drag one finger |
| Zoom towards a detail | Point and scroll, or pinch |
| Change the centre of rotation | Double-click the surface |
| Pan | Right-drag or slide two fingers |
| Return to the lake | R or Home |
| Select a view | M for the map, left and right arrows to step through views |
| Change light | L cycles sunset, night and daylight |
| Take a section | X or the cube button, then drag the depth slider |
| Walk from the viaduct to the Great Hall | V, then use the buttons above the view name or move with WASD |
| Great Hall, observatory, marble stairs | G, O, T |
| Look around inside | Drag to turn, scroll for lens zoom, double-click to look at a detail |
| Move inside | WASD, Shift for speed, Q down and E up |
| Hide the interface | H, then H or Escape to restore |
| Fullscreen | F where the browser allows it |
| Open close-ups, quality settings, controls and credits | ? |

The [map](Hogwarts-plan.png) has 20 numbered viewpoints. Select **Save drawing** to generate a 3840 × 3150 PNG from the current geometry. It contains the site plan, Black Lake elevation and an enlarged longitudinal section through the Great Hall. The scale bars refer to the model.

The [hall cutaway](http://127.0.0.1:4627/?v=19) reveals the hammerbeam roof and four long tables. The [tower cutaway](http://127.0.0.1:4627/?v=20) includes the portrait stairwell, ring walks and radial roof timbers. Drag and zoom in either section.

Water and brazier flames keep moving when visible. They pause when the tab is hidden, a dialog is open or the system requests reduced motion. To hold both at a reproducible instant, open [the lake with time fixed](http://127.0.0.1:4627/?still&t=1) or append `&still&t=1` to a viewpoint link. The value of `t` is in seconds. Camera controls still work.

## Reconstruction and scale

This is an independent architectural interpretation. The grounds and intact exterior follow the *Deathly Hallows* layout. The interior of the Grand Staircase uses the earlier films’ crisscross arrangement. The model includes the Great Hall, stairwell, observatory, covered timber bridge and entrance route as navigable spaces. Other buildings are primarily exterior studies. Camera movement is bounded by each space and allows close inspection of the structure. It can pass through furnishings.

The primary source is [Nic Henderson’s published film production drawings and construction studies](https://nichenderson.wordpress.com/2015/01/26/film-harry-potter-the-deathly-hallows-parts-1-2-london-uk-2008-2010/). The [miniature layout reproduced by the Harry Potter Lexicon](https://www.hp-lexicon.org/place/atlas-wizarding-world/atlas-of-hogwarts/hogwarts-blueprints/) supplies the whole-campus registration. Where the two layouts differ, the revised general arrangement takes priority for the southern precinct. For example, the terrace in front of the twin towers follows the revised plan.

| Drawing | Details carried into the model |
| --- | --- |
| F1113D | Intact arrangement, entrance axis, lookout, stepped link between buildings E and F, and lake datum |
| F1114C | Recessed porch, steps, cloister walks, matching gatehouses, cobbled cross and four panels of granite chippings |
| F01035A | Viaduct with 20 main spans, 42 upper openings, tapered piers and curved landings |
| F1154 | Great Hall side elevation, stone terrace and pepperpot |
| F1274B | 40-foot interior span and steeply pitched timber roof of the Great Hall |
| F1155 | Boathouse approach with 11 flights, 318 risers and a court 184 feet 6 inches above the lake |

The overview grid runs east along X and south along Z. Y measures height above the entrance court. The [survey transform](src/survey.js) rotates the local nave axis by −36° and uses 0.8635 grid units per foot, approximately 0.353 metres per unit. The [tower diameter study](https://hogwarts4d.home.blog/tag/moving-staircase/) and dimensioned sheets informed the scale. Plan alignment, some elevations, colours, glazing, furniture, distant terrain and landscape are approximate.

The shape and ornament were also informed by [studio model photography](https://static.independent.co.uk/s3fs-public/thumbnails/image/2015/01/27/10/Hogwarts_model_studio_tour.jpg), [the studio sets](https://www.wbstudiotour.co.uk/the-experience/explore-the-tour/sets/), [DNEG’s film work](https://www.dneg.com/our-work/harry-potter-and-the-deathly-hallows-part-2) and the Hogwarts 4D studies of the [Astronomy Tower](https://hogwarts4d.home.blog/2021/09/06/starting-the-astronomy-tower/), [covered bridge](https://hogwarts4d.home.blog/2020/06/28/completing-the-wooden-bridge-poa-edition/), [clock](https://hogwarts4d.home.blog/2020/05/02/the-prisoner-of-azkaban-clock/) and [early Grand Staircase](https://hogwarts4d.home.blog/2020/07/09/side-project-complete-ss-cos-grand-staircase/). [Cinesite discusses the later film staircase here](https://cinesite.com/digitalmediaworldharrypotterdeathlyhallows2/).

## Files and development

- **Hogwarts.html** contains the interactive study. It builds 2,661,118 source triangles plus 7,255 instanced pines and 17,124 clumps of grass, heather and shrubs. Visible geometry varies with the view. The default Native setting keeps the scene resolution fixed as you move.
- Run `npm run export` to generate **Hogwarts.glb**, the editable glTF 2.0 model in metres. In Blender, choose File → Import → glTF 2.0. The file has 47 named mesh groups, 2,222,794 triangles, 35 materials and 14 embedded texture images. Its origin uses the lake surface for zero elevation. The export includes the near landscape, a simple lake, static braziers and standard PBR materials. The surrounding mountains, instanced vegetation, procedural surface detail, interactive sections, atmosphere, lighting and animated reflections belong to the browser version. Supply your own lights in Blender.
- **Hogwarts-plan.png** and **Hogwarts.jpg** are the printable architectural sheet and a still from the viewer.

Run `npm start` from this directory and open [the local viewer](http://127.0.0.1:4627/) to work on the source modules. Runtime libraries are vendored. Node.js is sufficient to serve and export. Install the pinned esbuild dependency with `npm ci` before rebuilding the single-file viewer.

| Command | Result |
| --- | --- |
| `npm run build` | Rebuilds Hogwarts.html |
| `npm run export` | Generates Hogwarts.glb for Blender |

Both exports use [the same assembly](src/assembly.js). [Mesh construction](src/mesh.js) uses a shared local transform stack and indexed batches. The [plan](src/atlas.js) and [architectural sheet](src/plate.js) use orthographic projections of the model.

### Rendering

- The [masonry shader](src/masonry.js) lays out individual stone courses around cylindrical walls, radial joints around arches and overlapping slate on pitched roofs. [Rock strata](src/geology.js) follow the same bedding direction across the cliff and loose boulders. Three texture projections keep vertical rock faces from stretching.
- [Lighting](src/light.js) combines [three shadow projections](src/shadows.js) in an atlas up to 6144 × 4096 pixels, a 224 × 120 × 240 volume of [window light](src/lanterns.js) and [sky occlusion](src/skylight.js), and local reflections from lamps. [Atmospheric scattering](src/atmosphere.js) and [the finishing pass](src/finish.js) add distance haze, contact shadows, antialiasing and glow.
- [Black Lake](src/water.js) uses wind-driven waves, a reflected camera with depth and two [shoreline maps](src/shore.js) derived from the geometry. The finer map follows the hulls and slips. [Volumetric fire](src/fire.js) is rendered in the iron bowls. When the camera stops, [visibility queries](src/ripples.js) let the viewer reuse the static scene and update exposed water and flames at up to 30 frames per second on a 60 Hz display.

## Image and software credits

- [Three.js r182 and OrbitControls](https://threejs.org/) under the [MIT licence](vendor/LICENSE). [Cinzel](https://github.com/NDISCOVER/Cinzel) under the [SIL Open Font License](vendor/Cinzel-OFL.txt).
- [Poly Haven CC0](https://polyhaven.com/license) materials by Rob Tuytel — [Medieval Wall 02](https://polyhaven.com/a/medieval_wall_02), [Medieval Wood](https://polyhaven.com/a/medieval_wood), [Roof Slates 03](https://polyhaven.com/a/roof_slates_03) and [Aerial Rocks 04](https://polyhaven.com/a/aerial_rocks_04).
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) by Dario Barresi and Rico Cilliers, [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) by Amal Kumar and [Slate Floor](https://polyhaven.com/a/slate_floor) by Dimitrios Savva.
- [Belfast Sunset](https://polyhaven.com/a/belfast_sunset_puresky) by Dimitrios Savva, Greg Zaal and Jarod Guest, and [Kloppenheim 03](https://polyhaven.com/a/kloppenheim_03_puresky) by Greg Zaal and Jarod Guest.
- The lunar surface uses the [NASA Scientific Visualization Studio CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/), Ernie Wright (USRA), derived from Lunar Reconnaissance Orbiter imagery.
- The stairwell features 36 public-domain paintings from the [Art Institute of Chicago](https://www.artic.edu/open-access/open-access-images). The [gallery catalogue](Gallery.md) links to the individual works.
