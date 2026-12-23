# Aufgemacht!

Showing kids aged 6 to 10 how complex machines work, using the simplest examples. Each story opens
up one real machine. So far: a bicycle (`#bike`), a wheelbarrow (`#barrow`), scissors
(`#scissors`), a crane (`#crane`), electricity generators and batteries
(`#power`), what electricity can do (`#use`), the way of electricity from plant to socket (`#grid`), the role of the sun (`#sun`), steam, diesel, jet and rocket engines (`#engine`), hydraulics (`#digger`), a wind-up car (`#toy`), a pendulum clock (`#clock`), a battery car
(`#ecar`), an electric bicycle (`#ebike`), a "forever machine" to bust (`#forever`) and a car (`#car`), where everything comes together.

Open `index.html` in a browser. There is nothing to install or build. `node --test` checks the texts.

## Publishing

`.github/workflows/pages.yml` runs the tests and puts the site on GitHub Pages after every merge into
`main`. It needs Settings > Pages > Source set to "GitHub Actions" once.

## Stories

Every story follows the same path: the first push, the helpers inside, the trade-off, friction's cut,
the notebook. Guessing first, trying it and then finding out why comes from
[think-lab](https://github.com/ahaluma/think-lab).

The battery car and the electric bicycle grew out of the wind-up car and the bicycle (`grew` in their
files), and `#use` follows the generators the same way. They reuse the older drawings (`shared`) and tell what stayed and what is new.

The car ends differently: the child answers the three detective questions (`clues` in `js/car.js`) and only then gets the star.

### Links between machines and their energy source

At the end of "first push", a machine links to its source in `#power`, and every source there links
back. The links follow from the machine's `trail` (`SOURCE` in `js/map.js`), so a new machine gets
them by itself. A helper can also point to
other machines with the same part (`also` in `js/use.js`). `#power/compare` compares the sources, with their limits. Addresses: `#power/wind` opens one source, `#crane/push` a machine's first push.

Where a trail ends at the sun, a machine also links to `#sun`. That story shows what else it takes:
water, air and minerals for grain, mud, pressure, warmth and time for oil and gas, and which sources
do not come from the sun at all.

### Map

`#map` shows every place as an island world: the yellow road visits all of them from simple to tricky,
dotted shortcuts show where a place leads, and places the child has been to turn from grey to colour.
The shortcuts follow from the links above (`WAYS` in `js/map.js`). A new machine needs a spot in both
layouts of `MAP` and a short name in the language file. Visits stay in the browser (`localStorage`).

### How the texts are written

Easy to understand matters more than short. Say who does what and why, step by step, with things a child
can see in the picture. Explain a new word where it first appears. No figures of speech that a child has
to decode. "Kraft" is how hard something pushes or pulls, "Schubs" is what somebody puts in (energy).

### Lab

`#lab` lets children change one simple machine at a time and see when a push gets stronger, weaker,
redirected or shared. Parts of the machines link to their experiment (`LAB.PARTS` in `js/lab.js`).

`#lab` is a hall with one tile for each station (`LAB.STATIONS`: lever, wheel, gears, belts and so on). A
station has experiments first and then tasks:

- **Experiments** let the child swap exactly one part. The page says what changes, whether that takes more
  or less force, and gives an example from everyday life (`daily`). Where a drawing has more settings, `page()`
  makes several pages of it.
- **Tasks** (`LAB.TASKS`) have a goal and two or three parts to choose from. Only one does the job, and the
  picture shows what goes wrong with the others (`ends`). Before a task runs, the page asks what will happen, as in
  think-lab. The last station asks which of two machines helps. There are no points. Finished tasks are kept in the browser.
  Many ideas come from think-lab, without its numbers.

Addresses can hold a setting: `#lab/gears/small`. Every story links to `#lab/friction`.

### What builds on what

`js/recall.js` says which earlier story a story builds on. A child who has been there gets a short
question about it on the first page. Where it matters (`need`), a child who has not been there is
sent to that part first and finds a button back to the story. Both are offers, nothing is locked.
Inside a story, a helper can name an easier one to look at first (`before` in `js/power.js`).

### Extras

Below the machines, the start page shows sensor, control, software and motor in a few
sentences, and why land, water, air and space need different machines.
Explaining these in depth is out of scope. Pictures: `EXTRAS` in `js/draw.js`, words: `extras`.

### Parents, cards to print, offline

- `#parents` is a letter to parents, a draft to change: `parents` in `lang/de.js`.
- `#cards` holds eight experiments for home, two on an A4 page. Words: `cards`, pictures: `CARDS` in `js/draw.js`.
- `sw.js` keeps the whole site for offline use after the first visit. It reads the list of files from
  `index.html`, `style.css` and `manifest.webmanifest`. The workflow puts the commit into it, so each
  version is stored as a whole. To try it locally, serve the folder over `https`.
- There is no imprint or privacy page yet.

### Getting around

Home, back and next stay at the bottom of the screen on every page (at the top on the map). While
"next" is locked, a line above it says what is still to do (`todo` in `js/app.js`), and tapping it
points to the place. A story left halfway goes on where it stopped until the page is reloaded.

### Buttons

Every button shows a picture and a word (`face` in `js/app.js`, pictures in `js/icons.js`). Helpers use
their own small picture. Answers to a question only get a circle to tick, so that no picture gives the
answer away. A new machine or experiment needs an icon with its id.

## Languages

German is the first language. English and Nepali are planned.

- All words are in `lang/de.js`. The code and the pictures contain none.
- To add a language, copy that file to `lang/en.js` or `lang/ne.js`, translate it, and add its script
  line to `index.html`. The language switch then appears by itself.
- `node --test` fails if a language misses a line.
- The fonts in `fonts/` already cover Nepali (Devanagari), with extra line height.
- An English version of the bicycle story is in the history, in `bike/index.html`.

## Files

- `js/app.js`: the story engine, the same for every machine and language
- `js/bike.js`, `js/barrow.js`, `js/scissors.js`, `js/crane.js`, `js/power.js`, `js/use.js`, `js/grid.js`, `js/sun.js`, `js/engine.js`, `js/digger.js`, `js/toy.js`, `js/clock.js`, `js/ecar.js`, `js/ebike.js`, `js/forever.js`, `js/car.js`: pictures and movement of one machine
- `js/lab.js`: the experiments in the lab
- `js/map.js`: the map and the ways between places
- `js/icons.js`: the pictures on the buttons
- `js/recall.js`: what a story builds on, and the questions about it
- `js/closeup.js`: tools for the moving close-ups of parts
- `js/bikeparts.js`: the moving close-ups of the bicycle parts
- `js/draw.js`: shared drawing parts
- `js/i18n.js`: language choice and text lookup
