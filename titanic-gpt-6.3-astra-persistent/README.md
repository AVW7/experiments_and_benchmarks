# TITANIC · WHAT IF

[![Titanic from the starboard side, cut open from the stern to the bow, with the engine rooms and cabins lit above the black Atlantic](readme-preview.jpg)](Titanic-What-If.html)

Open four compartments at the bow and watch the water stop. Open a fifth and watch the same bulkhead from the same angle. The deciding moment is when the ship has settled far enough to let water over the top.

**[Get the offline viewer](Titanic-What-If.html)** · [Compare four and five compartments](#what-changes-the-outcome) · [How it works](#how-it-works)

On GitHub, select the HTML file and choose **Download raw file**. Open the saved file in a browser with WebGL 2. The whole scene and sound are inside. You can turn off Wi-Fi before you open it.

## First trip

The **Cinematic** tour starts automatically. With Reduce Motion enabled, press **Play** to begin. Turn on the speaker for sound. The ship starts underway. At **0:06** the iceberg strikes and water begins to enter. At **0:45** the sea reaches the upper edge of the hull a quarter of the ship’s length back from the bow. At **1:45** the stern disappears. The remembrance holds for two more seconds.

The ship’s clock runs from just before the collision at 11:40 pm to the sinking at 2:20 am. Those times come from the [British inquiry](https://www.titanicinquiry.org/BOTInq/BOTReport/botRepMessages.php), which also records [immediate flooding](https://www.titanicinquiry.org/BOTInq/BOTReport/botRepFlooding.php). The viewer varies the speed of the clock to keep the scrape and the last plunge visible. The 45-second position is a visual cue calculated from the model. It measures length along the hull, independent of the percentage of compartments flooded.

- **Cinematic** has 29 shots in 1:45. It sweeps over the bow, follows the ruptured plates into the hold, and moves through the post office and bunks to a teacup in the dining saloon. Watch the Grand Staircase around 0:35 and again at 1:02 as the room floods. The camera passes over the funnels and descends to the lifeboats before rounding the stern.
- **Drag to look around during the tour.** Scroll or pinch to zoom. You can hold the same drag as the camera pulls back and moves into another room. Choose a specific camera to stay with it. Press **C** or select **Cinematic** to rejoin the tour at the current time.
- Open the camera menu at bottom right or press **V**. The button reads **Cinematic** during the tour and **Cameras** when you select a manual view. Try **Bow rail**, **Bridge**, **Stern rail** or **From the lifeboats**. You can change cameras while the ship moves or while playback is paused.
- **Voyage camera** follows the exterior, including a dive alongside the torn plates. **Whole ship** holds the profile in view. Press **Cutaway** or **X** to open or close the hull. Selecting an interior or **Flooding tour** also exposes the section. Once your station is deep underwater and out of view, the camera returns to the surface. Rewinding restores the station.
- In **All rooms**, choose **A cup of tea** to follow the china as it slides across the cloth and falls. Drag to orbit, scroll or pinch to zoom, and use Shift-drag or two fingers to pan.
- Watch the chart rolls near **0:50**, the suite lamp at **0:54** and the dining chairs at **0:56**. Scrub backwards to replay the motion. At **1:02** the chandelier hangs nearly vertical while the stairs tilt and the luggage starts to float.
- **Replays** in the camera menu offers three angles on the impact. **From a fixed point** shows the ship moving past the ice. **From the forward deck** shows pieces of ice bouncing on the planks. **Follow the scrape** takes you down to the plates.
- Press **Inspect damage** to see the rivets and watch a joint fail in slow motion. The two chevrons move between openings. **Back to voyage** restores the same instant and speed.
- Open **Settings → Change damage** or press **W**. The bow is on the right. Try **First four** and then **First five**, or tap individual compartments. The highlighted ones are open to the sea. Choose **Run simulation**.
- Drag the timeline either way. **Result** jumps to the outcome after contact. A custom run starts at 2×. Use the speed button to change it. The viewer uses **Cinematic** graphics on desktop and mobile.

| Grand Staircase | Dining saloon | Chart room |
| --- | --- | --- |
| ![Clock, carved panels and iron railings beneath the lit dome](views/staircase.jpg) | ![A cup of tea and a folded napkin on the table](views/tea.jpg) | ![An open log, dividers and a chart on the navigation table](views/chart.jpg) |

| Above water · D | Beneath the same deck · B |
| --- | --- |
| ![Small pieces of ice on the illuminated forward well deck](views/deck.jpg) | ![A parted seam and empty rivet holes below the waterline](views/plates.jpg) |

<details>
<summary>Keyboard and links to particular moments</summary>

| Key | Action |
| --- | --- |
| Space | Play or pause |
| ← / → | Move two seconds, or ten with Shift |
| I / F | Replay historical impact / hold the camera over the sea |
| D | Replay the historical pass from the forward well deck |
| B | Inspect the largest opening in this run, or return to the voyage |
| ← / → in inspection | Step through the rupture, or switch openings with Shift |
| W / X | Change damage / open or close the cutaway |
| V | Open the camera list |
| 0 / C | Frame the whole ship / resume Cinematic |
| M / H | Sound / hide or show controls |
| R / ? | Restart the historical run / show help |

Append a query to the viewer URL or the saved HTML filename in the address bar. A time in the URL pauses on that frame. Add `&play=1` to play from there, unless Reduce Motion is enabled.

| Query | View |
| --- | --- |
| `?t=0` | The opening of the automatic tour |
| `?view=story&t=45` | Exterior voyage without automatic cutaways |
| `?view=cinematic&t=62` | Automatic tour during the Grand Staircase shot |
| `?view=tour&t=0` | The cutaway before the approach |
| `?room=grand-staircase` | The clock under the glass dome |
| `?room=a-cup-of-tea` | The cup in the dining saloon |
| `?room=chart-room` | A route across the North Atlantic |
| `?t=3` | Looking forward from the bow just before impact |
| `?view=impact` | The pass from a stationary camera with a live underwater view |
| `?view=deck&t=5.41` | Start on the forward well deck. Press Play to watch the ice go by. |
| `?view=damage` | Pause on the largest opening. Press Play to replay the rupture. |
| `?view=damage&bay=6` | Inspect the small leak into the forward bunker of boiler room 5 |
| `?t=13.82` | The parted plates below water |
| `?room=hold-no-3&t=18.5` | The first rush of water into the hold |
| `?t=22` | The flooded post office |
| `?t=26.8` | A teacup in the first-class dining saloon |
| `?room=a-cup-of-tea&t=25&play=1` | Follow the cup as it moves |
| `?t=49&play=1` | Watch rolled charts, the lamp and the dining chairs |
| `?t=32.1` | Water pouring over a bulkhead |
| `?t=34.7` | The Grand Staircase before it floods |
| `?t=45` | The waterline at the forward quarter |
| `?room=grand-staircase&t=62` | Water reaching the staircase |
| `?room=wheelhouse&t=55` | The bridge above the sinking bow |
| `?room=stern-rail&t=68` | Looking aft from the poop deck |
| `?t=69` | Above the funnels |
| `?view=boats&t=72` | Watching from sea level |
| `?t=81` | Rounding the stern |
| `?t=105` | The final scene and remembrance |
| `?room=shaft-tunnel` | The drive beneath the aft holds |
| `?view=tour&damage=15&minute=90` | Four spaces open at 1:10 am |
| `?view=tour&damage=31&minute=90` | Five spaces open at 1:10 am |
| `?damage=15&t=105` | Four forward spaces flooded |
| `?damage=31&t=105` | Five forward spaces flooded |

`minute` measures elapsed ship time after contact. `t` selects a second of the playback and takes priority if both are present.

`damage` is an integer from 0 through 65535. From bow to stern, the 16 switches are worth 1, 2, 4, 8 and so on up to 32768. Add the values of the open compartments.

</details>

## What changes the outcome?

The same boiler room, 90 minutes after contact. In the first run, the water in the hold on the right stops 1.60 m below the top of the dividing wall. In the second, the boiler room itself floods. Look on the left for water spilling into the next room at 0.74 tonnes per second.

| First four | First five |
| --- | --- |
| ![Boiler room 6 stays dry with water confined to the holds on its right](views/four.jpg) | ![Water fills boiler room 6 and spills over into boiler room 5 on the left](views/five.jpg) |

| Spaces open to the sea | Model result | Water or time |
| --- | --- | --- |
| None | Stays afloat | No ingress |
| First four | Stays afloat | About 4,985 tonnes aboard at 2 h 40 min |
| First five | Sinks | About 3 h 3 min |
| Historical six | Sinks | About 2 h 40 min |
| All sixteen | Sinks | About 1 h 4 min |

The historical case opens the forepeak, three holds and boiler rooms 6 and 5. The six openings total about one square metre. Their sizes and the hydraulic assumptions are estimates informed by the [inquiry](https://www.titanicinquiry.org/BOTInq/BOTReport/botRepGradEff.php) and a [later engineering analysis](https://www.encyclopedia-titanica.org/community/attachments/study-titanic-pdf.39309/). Matching the known sinking time is a calibration check. The other times are predictions of this model. In 50 sensitivity runs, the five scenarios kept their survival outcomes as the flow and pump assumptions changed. The times varied.

## How it works

1. **Contact.** The ship enters at about 22 knots. At 120 steps per second, [the collision solver](src/contact.js) samples 501 patches on the ice, including 123 on its upper face. Pressure crushes the contact face, slows the ship and changes the motion of both bodies. Look for the rivets giving way, the crease and the opening between the [two plate edges](src/plating.js).
2. **Inflow.** Each breach opens over time. The difference in pressure between the sea and the water already inside governs the rate. The [flooding model](src/flood.js) records the volume in each of 16 spaces. Eighty sections through the hull tell it how much water the ship displaces and where that buoyancy acts.
3. **Trim and spill.** As the bow fills, the ship settles and tilts. The model solves for the new water surfaces and moves water across a bulkhead when the higher side reaches its crest. It also accounts for pumps and openings that become submerged. The [local wave calculation](src/tank.js) spreads incoming water over the tank top when you look closely.
4. **Structural load.** A [beam model](src/girder.js) compares buoyancy with the distribution of weight. If the bending stress passes the estimated limit, two sections can rotate at a yielding joint. Excess strain or force can break the joint. Each half then moves and floods independently.
5. **Outcome.** The run checks for submergence or sustained balance. The earliest stable verdict is 2 h 40 min. A lingering leak can keep the calculation running for several simulated days. The timeline samples the calculated states so rewinding repeats the same event.

### What is simplified

The hull and decks follow period plans. The section brings rooms at different distances from the centreline into view together. Furnishings, lamps, machinery layouts and some bulkheads are representative. One visible shaft stands in for the central passage. The cutaway exposes steel below the sea so you can watch the water rise. [The lens](src/lens.js) reconstructs the height of visible surfaces in the sea frame and includes the passing swell. Below the outside waterline, warm light falls off more rapidly than blue light. The level of water inside each space still comes from the flooding model.

The [1912 inquiry](https://www.titanicinquiry.org/BOTInq/BOTReport/botRepExtent.php) placed the damage low on the starboard side, spread over roughly 300 feet (91 m) of hull. [NIST’s account of the sonar survey](https://www.nist.gov/preserving-past/ships-and-space/science-showed-how-tiny-iron-flaw-doomed-titanic) describes six thin tears with a combined opening of roughly one square metre. In the reconstruction, they sit about 7.4 m beneath the original waterline. The inspection camera hides the ice and lights the steel so you can see its shape. Each seam has a specified effective area. The exact bends, scraped paint, rivet paths and internal lighting are illustrative.

[Lookout Reginald Lee](https://www.titanicinquiry.org/BOTInq/BOTInq04Lee03.php) saw ice fall onto the forward well deck. [Able seaman Ernest Archer](https://www.titanicinquiry.org/USInq/AmInq07Archer01.php) described small pieces. The number, launch speeds and paths of the [fragments](src/deck-ice.js) are estimates. They start on the moving ice and travel under gravity, then bounce and slide against the ship. They do not affect its motion. Lee remembered a slight heel to port at contact. Here the pressure below the waterline rolls the ship slightly to starboard. The model omits the later sideways list from uneven flooding.

You decide where the plates fail. Contact sets the motion and timing. Some custom selections require a different glancing course or damage beyond the direct pressure footprint. With no damage the ice passes clear. The four- and five-compartment comparison holds the other modelling choices fixed.

The [room simulation](src/room-physics.js) uses the deck angle, the impact acceleration and the depth of water in each compartment. Loose pieces have different friction, inertia and buoyancy. Tableware can leave a table and bounce on the deck. Hanging lights pivot at the ceiling. The liquid surface tilts inside the cup. Contact between neighbours uses simple shapes along the length of the ship, with bounded travel around fixed furniture. Some assemblies move together, including the cup and its saucer. Built-in furniture stays attached. These movements illustrate the forces at work. They are estimates, and they do not change the ship’s trim.

The global solver follows lengthwise trim and sinkage. Water below decks is grouped by compartment, with estimates for the space taken by machinery and cargo. The jets, spray, spills and surface waves visualise flow at a smaller scale. Individual drops do not drive the mass calculation. The projecting cut plane shortens their visible travel. Ice shape, drag, power failure, final angles, moving furniture and boat launches are approximations. The breakup sequence is one possible reconstruction. In the historical voyage, [anonymous figures](src/silhouettes.js) sit in the launched boats and drift with the water during the final plunge. Their numbers and positions are illustrative. There is no passenger survival model. The separate 89.5-second film retains its own edit, cutaway and four-compartment example.

## Run or host it

The [offline viewer](Titanic-What-If.html) includes the scene and all eleven sound effects. Download the file and open it directly in a WebGL 2 browser.

To run from source, install Node.js and run these commands in this folder.

```sh
npm ci
npm run build
npm start
```

Open the [development viewer](http://127.0.0.1:43817/) or the [static build](http://127.0.0.1:43817/build/). Set `PORT` before starting to use a different port.

After editing, run `npm run build` to regenerate the offline HTML and the static site. To publish the site, serve the contents of `build/` together, including its `assets/` folder. The hosted viewer loads the audio files when you first turn on sound.

The camera thumbnails are already included. To refresh them, install Google Chrome, run `npm run build`, then `node tools/previews.mjs` and build again.

## Sources and credits

The 3D geometry, surface patterns, lighting, camera and simulation are built for this project. Three.js powers the WebGL renderer. Its MIT notice is included in both builds. The eleven original sound effects were created with Codex’s built-in Sound tool and mixed according to the camera and simulation. ImageGen was used for visual studies. The browser draws the ship, ice and water in 3D. No reference photographs, generated stills, film footage or film score are bundled.

See [the plans, photographs, engineering sources and software credits](SOURCES.md) and [the project prompts](PROMPTS.md).

*In memory of the more than 1,500 people who lost their lives that night.*
