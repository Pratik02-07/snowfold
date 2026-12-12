# Snowfold

Add drifting snow to any website. Draw a single stroke with a mouse or finger, watch it unfold into a six-armed snowflake, then flick it into the snowfall.

[Try the live demo](https://pratik02-07.github.io/snowfold/) · [View on npm](https://www.npmjs.com/package/snowfold) · [Source on GitHub](https://github.com/Pratik02-07/snowfold)

**2.48 kB gzipped** · Zero runtime dependencies · Plain JavaScript and React

## Install

```sh
npm install snowfold
```

## JavaScript

In a bundled app, start Snowfold once after the page body is available.

```js
import { startSnowfold } from 'snowfold';

const stop = startSnowfold();
```

Call `stop()` when the page or route unmounts. It removes the canvas and event listeners.

## React

Mount `<Snowfall />` once in your layout. React runs the cleanup function returned by the effect when the component unmounts.

```jsx
'use client';

import { useEffect } from 'react';
import { startSnowfold } from 'snowfold';

export function Snowfall() {
  useEffect(() => startSnowfold(), []);
  return null;
}
```

## Plain HTML

[Download snowfold.js](https://pratik02-07.github.io/snowfold/snowfold.js) beside your HTML file. Serve both files over HTTP and add this script to the page.

```html
<script type="module">
  import { startSnowfold } from './snowfold.js';
  startSnowfold();
</script>
```

## Let visitors draw snowflakes

Use this example in place of the basic HTML script. Drag across the dark area to draw one branch. Lift your finger or release the mouse to send the crystal into the wind.

```html
<div id="sketchpad" style="height: 240px; background: #102630"></div>
<script type="module">
  import { startSnowfold } from './snowfold.js';

  startSnowfold({
    drawSurface: document.querySelector('#sketchpad')
  });
</script>
```

The snowfall lets clicks and scrolling pass through. Only the drawing area captures gestures. Snowfold pauses in hidden tabs and respects reduced motion by keeping drawn crystals still.

## Prompt for AI coding agents

Copy this into your IDE agent with your project open, or [use the demo’s copy button](https://pratik02-07.github.io/snowfold/#install).

```text
Add Snowfold to this website. Inspect the project and follow its conventions.
For a bundled app, run npm install snowfold and import { startSnowfold } from 'snowfold'.
Start it once after the page body is available.
For React, mount a client component in the main layout and use
useEffect(() => startSnowfold(), []) so React handles cleanup.
For plain HTML without a bundler, download https://pratik02-07.github.io/snowfold/snowfold.js
beside the HTML file and import it from './snowfold.js' in a module script.
Preserve reduced-motion support. Clean up on unmount.
Test that navigation never duplicates the snow and that links and scrolling still work.
```

## Local development

From the [source repository](https://github.com/Pratik02-07/snowfold), use Node.js 22, npm and tar. Run `npm start` to open a [local preview](http://127.0.0.1:4173/snowfold/). Set `PORT` to change the port.

Run `npm test` to build the demo, check the packaged module and enforce the 4,000-byte gzip budget. With Chrome and Python Playwright installed, run `python tests/browser_smoke.py` for browser checks.

## License

[MIT](https://github.com/Pratik02-07/snowfold/blob/main/LICENSE)
