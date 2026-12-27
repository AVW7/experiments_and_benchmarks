Build TITANIC: WHAT IF, the most beautiful, photorealistic, interactive 3D Titanic you can get running in a browser.

The whole ship floats in front of me at night, cut open from bow to stern so I can see every deck glowing inside. Then she hits the iceberg, and the water goes where physics sends it. I can change the damage and find out whether she survives. Every decision should serve that moment.

This is for a video on X that makes people stop scrolling, then want to play with it themselves. My best 3D posts are cutaway scenes you can orbit and zoom into. The subway and airport cutaways in my experiments_and_benchmarks repo show the quality I'm used to. Go well past them.

Three.js, WebGL, WebGPU, WebAssembly and Blender are examples, not requirements. Choose what gives the best result.

THE EXPERIENCE

The opening
- April 14, 1912, just before 11:40 PM. Black, still water, a sky full of stars, and the ship moving with every window lit.
- The camera glides along the hull as it opens into a cutaway: boiler rooms, engines, cargo, third-class cabins, the Grand Staircase, dining rooms, the bridge.
- I can orbit 360 degrees and zoom without a cut from the whole ship down to a teacup on a table.
- Every room should reward zooming in, with small details that feel lived in.
- The first frame is the video thumbnail, so it has to look great as a still.

The collision
- The iceberg comes out of the dark and scrapes along the side. Inside, water breaks into the forward compartments.
- The 2 hours and 40 minutes play in about 90 seconds. I can pause, rewind and drag the timeline.
- Water rises, spills over the tops of the bulkheads and pulls the bow down. Loose furniture slides. Lights go out as the power fails.

What if
- I click compartments to choose which ones the iceberg opens, then run it again.
- Show a clear result: SHE SURVIVES or SHE SINKS, with the time it took.
- It should be so easy to play with that people want to try one more.

THE SIMULATION
The flooding is real, not a prepared animation. Each compartment fills on its own, and the weight of the water decides how the ship tilts, settles and sinks. With the real damage, she should sink in roughly the time she did. Historians say she could have stayed afloat with only the first four compartments flooded, so check that too. If a result looks wrong, find the cause. Don't force the answer.

HOW THINGS SHOULD MOVE
- The ship is enormous. She moves slowly and never bobs like a toy.
- Water has weight. It pours, pools at the low end and finds the next opening.
- Objects slide only when the floor is steep enough, and they stop against something.
- The camera moves like a slow film crane.

SOUND
Make all of it with Codex's built-in sound generation: engines, sea, ice on steel, rushing water, groaning metal, then silence. What I hear should depend on where the camera is.

RESPECT
About 1,500 people died. Show people only in the calm opening. After the collision, show the ship, the water and the lifeboats, with no people in distress, jokes or scores. End the historical version in silence with a short line remembering them.

LIMITS
- Use only GPT-6.3 Astra, including for subagents.
- Base the ship on real deck plans and photos. Don't copy anything from the movies.
- Use only assets whose licenses allow a public, monetized video and an open repo. Credit them.
- No API keys, tokens or private information in the code, prompts or repo.

IT'S DONE WHEN YOU HAVE CHECKED THAT
- You watched and listened to a full recording in real Chrome, then checked the motion between frames in the opening, the collision and the final minutes. No clipping, floating objects, water passing through walls or sudden jumps.
- You zoomed into at least 12 different rooms, and each one looks like a real place.
- The real damage, the first four compartments, no damage and every compartment open all give believable results.
- Someone who knows nothing about ships can use the what-if view without instructions.
- It holds 60 FPS on my Apple Silicon Mac and has lighter settings for weaker laptops and phones.
- The hosted build needs no login or install and loads in under 10 seconds on normal home internet. Extra detail can load as I zoom in.
After each check, fix the weakest part and check again. The opening cutaway and the flooding matter most.

WORKING WITH ME
- Start with a short plan, then get a rough version running and send me the local link. Keep going while I try it.
- Another project may be running on this Mac. Use your own port and folder, and don't touch its files or processes.
- Update me when you have something new to see, find a problem or change direction.
- If one approach doesn't work, try another. If one part is blocked, finish the rest and tell me what's missing. Ask me before replacing something I asked for with something different.
- If my feedback would make it worse, tell me why.
- Ask me before publishing it.

WHAT TO GIVE ME
Work on a new branch in a separate git worktree, in a new folder: titanic-gpt-6.3-astra-persistent. Open a PR with:
1. The project, one offline HTML file, and a build ready to host on my site.
2. A 16:9 video with sound, under 90 seconds: the lit ship opening up, a zoom from the whole ship to a small object, the flooding, and one what-if where she survives.
3. A README for people who just saw the video: a preview image, how to use it, how the flooding works, what is simplified, sources and credits.
4. PROMPTS.md with this prompt and every later prompt from me, word for word.
Then tell me what you tested and what still isn't right.

---

where 'I checked the airport and subway previews because you named them as references.'?

ok i see, continue working

Omit that follow-up from the public copy

use image gen to images for reference when need, for heavy duty visual detail and physics

i tried it, the impact with the iceberg has 0 physics, the ship doesnt even move, no holes nothing, treats the iceberg as hologram

after the hit with the iceberge the ship moves a bit but you cant see a whole or. astutural damage, see how ir was in real life that moment

Keep it local for now

start wrapping up

couple of things i want fixed:

the time it takes to start sinking should be the real time it took, just speed up so fits within 1 min, since the ship starts moving hits the iceberg, starts sinking, finishes sinking completely at the 2 min mark, at the poepl on the water, if thats how it happened.


then instead of the what if button i want to see a camera swich dropdown up list, to see those iconinc places of the ship people recognize the titatic as it sinks, so i can change it, the ship wont ge tthe cutway automatically, only if the camera choose amerita, or just the regular cutaway button always there if the user wants. so i guess the ecplore button is now gone becaue we will rteplace the what if button

start hit sink 25% 1 min, full sink 2min mark

Distant, respectful silhouettes in the water and lifeboats

grpahics only cinamtic

you have max 30 min

the first 15 sec are not needed, too long until they get to the iceberg, total now 1:45

As the ship starts sinking, if he's in a cutaway, the part that is already underwater is nice because it has water. But if that part that has water inside and is also underwater looks weird. You know what I'm saying? So like even if part of the ship is underwater, looks weird because the part that already has water looks like it's still above the water with water. But then if it sinks and also has water inside, doesn't look like it's under the level of the sea. Am I making sense?

I saw you put a lot of work in like a lot of the rooms and everything. And in two minutes it's hard for me to go through all of them. So now it's going to be automatic instead of me choosing, I mean, you can leave the button to choose the rooms and the cameras as well, but there should be an option calling like cinematic or whatever that shows different angles, cutaway of the, of the sinking, of the water going in, different angles of the cameras of the rooms, all of that within the two minutes

1:45 sorry

cinematic tour should be the default when app starts

Yeah, but then something is wrong because I started the preview already and I didn't see any cinematic. Stayed in the same camera. Boring. So many rooms, so many nice places we can show. And nothing was shown. And then also while the cinematic cameras go, I will be able to still drag with the mouse. So if I'm dragging with the mouse and the camera moves, it will zoom out and then go in. It will not just automatically move, you know? But if I'm dragging and whatever, it will just change. And I can keep dragging the other place, you know what I'm saying? But we should use that minute 45 to show like cinematic angles of everything that we built, you know

you have 20 more min to work

nvm my bad, 1h max if needed, if you can finihs earlier then better

the ship is getting tilted but tno physics on the objects moving as that happens, lamps etc in the rooms for emxpale, cups of cofee, chairs, etc, the whole thing needs to follow physics, you have 30 min fix it
