# Snowfold

Snow crystals drift across the viewport as soon as you start the effect. Give visitors a drawing surface and their strokes become six-armed crystals they can flick into the wind. The plain JavaScript and React integrations use the same dependency-free browser module.

## Install from npm

Once published, run `npm install snowfold`. The introduction page also provides the versioned tarball and a copyable prompt for IDE agents.

## Try it locally

From the project source folder, run `npm start` with Node.js 22, npm and tar available. Open [the local introduction](http://127.0.0.1:4173/snowfold/) to draw a crystal, copy an integration example, or download the installable package. To use a different port, set the `PORT` environment variable.

## Plain HTML

Copy the [browser module](./snowfold.js) beside your HTML and serve both files over HTTP.

```html
<script type="module">
  import { startSnowfold } from './snowfold.js';
  const stop = startSnowfold();
  // Call stop() when your page or route is disposed.
</script>
```

## React

Download the tarball from the introduction or run `npm run build` to generate it in `_site/`. Put it in your React project and run the following command.

```sh
npm install ./snowfold-0.1.0.tgz
```

```jsx
import { useEffect } from 'react';
import { startSnowfold } from 'snowfold';

export function Snowfall() {
  useEffect(() => startSnowfold(), []);
  return null;
}
```

Mount `<Snowfall />` once in your page layout. In frameworks with React Server Components, place it in a client component.

## Draw and release

Pass an existing element with a visible width and height as `drawSurface`. The first point of a drag is the center of the crystal. One stroke becomes six arms and the final flick determines the release velocity.

```js
const stop = startSnowfold({ drawSurface: document.querySelector('#sketchpad') });
```

The full-screen canvas lets clicks and scroll gestures reach the underlying site. Only the dedicated sketchpad captures gestures. Calling `stop()` removes the canvas, animation, and listeners and restores the sketchpad's inline touch behavior. Reduced-motion visitors can draw stationary crystals. Switching to a hidden tab pauses the animation.

## Size and checks

`npm test` builds the introduction, packs the npm archive, verifies the public ES module imports on the server, and checks the actual shipped browser file against a limit of 4,000 bytes at gzip level 9. The build prints the exact byte count and displays the size in kilobytes on the introduction page. The tarball also includes this README and package metadata.

To run the browser checks, install Python's Playwright package and Chrome, then run `python tests/browser_smoke.py`. Set `SNOWFOLD_BROWSER` to `msedge` to use Edge.

## GitHub Pages

When ready to publish, put this project in a GitHub repository, select **Settings → Pages → Source → GitHub Actions**, and push to `main` or manually run the **Snowfold introduction** workflow. The workflow checks the package and uploads `_site/`. All site assets and the tarball use repository-relative links.
