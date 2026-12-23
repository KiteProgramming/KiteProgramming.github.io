# Tasos Panayi's portfolio

A small Cyprus made of blocks. It builds itself when the page opens, and a blocky Tasos shows you round: a football
pitch for NoveltySports, a padel court, a high street, a payments bridge you can try to break, balloons at sunset and a
pier at night.

Live at https://kiteprogramming.github.io

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # the payments model, and how much detail gets drawn
npm run build     # type check, build, and write the text into dist/index.html
npm run preview
```

Pushing to `main` publishes the site with [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## Where things are

- `src/content.ts` has every word and link on the page. Start here to change what it says.
- `src/ui` is the page: React components and one stylesheet, `src/styles.css`.
- `src/world` is the island, drawn with three.js. `stops.ts` says where the camera stands at every stop, what time of day
  it is and what Tasos is doing there. Every other file builds one thing: `island.ts`, `figure.ts`, `pitch.ts`,
  `bridge.ts` and so on.
- `src/lib/coast.ts` is the outline of Cyprus as longitude and latitude. The island and the little map both come from it.
- `src/lib/payments.ts` is the working model behind the bridge: signed messages, no double entries, and a check for
  anything that got lost. `test/payments.test.ts` tries to break it.
- `src/lib/quality.ts` decides how much detail a device gets.

## How it draws

Everything is a box with its edges cut off. The ground is one instanced mesh and every place on the tour is one merged
mesh, so the island takes about 70 draw calls. The boxes drop into place in the vertex shader.

The page lowers its resolution, then drops the shadows, when a device can't keep up, and brings them back when it can.
People who ask their device for less motion get a still picture at every stop. Without WebGL there is a photo, and
without JavaScript all the text is still there.

A phone held upright shows the scene above the text. Held sideways, and on anything bigger, the scene is next to it. In
both cases the camera first measures the space the text leaves free, then widens its view until the scene fits.

## Font

[Archivo](https://github.com/Omnibus-Type/Archivo) by Omnibus-Type, under the SIL Open Font License.
