# Our anniversary website

Open `index.html` in a browser. Keep all files in this folder together.

| File | What it is |
|------|-----------|
| `index.html` | Page structure and text, plus the garden drawing |
| `style.css` | Colours, layout and animations |
| `puzzle.js` | Corner flowers, the heart puzzle, the heart-expands finale |
| `garden.js` | The path, plants, clickable places and opening the four pages |
| `state.js` | The basket (fruit she is carrying) and what is on the table, saved in the browser |
| `art.js` | Drawings of the fruit, ingredients, tools, doughnut and basket |
| `drag.js` | The grab-and-move engine (mouse and touch) |
| `farm.js` | The farm: tap fruit to pick it |
| `lake.js` | The lake page: a music player. Add your songs here (full instructions at the top of the file) |
| `songs/` | Put your .mp3 files in this folder |
| `kitchen.js` | The kitchen: cut and serve fruit, bake the doughnut, make the blueberry sauce |

## How it flows
1. The heart breaks into pieces. She drags them back.
2. The heart swells, fades, and the garden is revealed.
3. Clicking the house, farm, lake or wedding area opens its page.

## Common edits
- **Change colours:** the `:root` block at the top of `style.css`.
- **Change the puzzle text:** the `<div class="copy">` block in `index.html`.
- **Change what each place says:** the `PAGES` object in `garden.js`.
- **Make the puzzle easier/harder:** `SNAP` in `puzzle.js`.
- **Add songs, photos or voice messages later:** replace the "Coming soon" card
  for each page (the `.page` section in `index.html` and `showPage()` in `garden.js`).

The heading font loads from Google Fonts, so it needs internet. Offline it falls back to Georgia.

## Screen sizes
The site scales to the screen: phones, tablets and PCs. The garden column grows with the
screen height, and on wide screens extra trees, bushes and flowers fill the sides. On a phone
held sideways (very short screen) the garden scrolls up and down.

## Putting it on GitHub Pages
1. Create a repository and upload these files to the **top level** (not inside another folder).
2. Repository **Settings > Pages > Build from a branch**, pick `main` and `/ (root)`.
3. After a minute your site is live at `https://YOUR-NAME.github.io/REPO-NAME/`.

## The farm and kitchen game (everything is grabbed and moved)
Works with a finger or a mouse. Press Enter on anything to do it without dragging.
- **Farm:** pick a fruit up and drop it in the basket at the bottom. A quick tap also works. Picked fruit grows back after 9 seconds.
- **Kitchen, fruit tab:** with an empty basket the plates are empty and she is sent to the farm. Otherwise drag a fruit onto the cutting board, swipe the knife across it (watermelon, peach, orange), then drag it onto the platter.
- **Doughnut:** drag flour, sugar, milk, egg and butter into the bowl and stir with the spoon in circles. Roll the dough with the rolling pin, press the cutter on it. Drag the doughnut into the hot oil and out onto the rack when it is golden. Drag 3 blueberries and sugar into the pot and stir. Drizzle the sauce with the ladle, then drag the doughnut to the dessert plate.
- Progress is saved in the browser. "Clear the table" resets the plates.
- Numbers you can tweak are at the top of `kitchen.js` (swipes needed, stir rounds, frying time, golden zone, how much to drizzle) and `farm.js` (regrow time).
- The message shown when the doughnut is served is in `kitchen.js` (search for "Happy 6 months").
- `drag.js` is the shared "pick it up and move it" engine used by both pages.

## The lake and the wedding area
Both show a "Coming soon" card for now.
- **The lake music player is already built** (`lake.js`, a music-app style player with a playlist, mini player and full-screen "Now playing"), but it is switched off. To turn it on: add a script line for `lake.js` in `index.html` just before `garden.js`, and un-comment the `want("lake", ...)` line in `garden.js`. The big comment at the top of `lake.js` explains how to add your songs (put .mp3 files in the `songs/` folder and list them in `SONGS`) and how to copy the page design for another place.
- To give the wedding area a real page, follow the same steps in that comment.
