# Ambivid

Ambivid adds ambient light effects around the YouTube video player.

## Add to your browser

- (chrome)[]
- (firefox)[]
- (opera)[]

Note that chtome based browser support chrome addons.

## How to Use

1. Open a YouTube watch page (`https://www.youtube.com/watch?v=...`).
2. Click the Ambivid button in the player controls.
3. Press `Esc` or click the background to stop the effect and restore the page.

## Permissions and Privacy

Ambivid requests no API permissions and has no background page or service worker. Its only host access is the YouTube content script (`*://*.youtube.com/*`).

- There is no remote code.
- There is no tracking.
- There is no data colelcted

## How to Build

### Requirements

- Node.js with npm, to install the Grunt toolchain and build packages.
- Chrome, Opera or Firefox 140+ to run the extension.

### Install dependencies

```sh
npm install
```

## Build

```sh
npm run build
```

The Grunt build copies the runtime files and the matching manifest, flat, into:

- `build/chrome/`
- `build/opera/`
- `build/firefox/`

and produces the release archives:

- `dist/Ambivid-3.0.0-chrome.zip`
- `dist/Ambivid-3.0.0-opera.zip`
- `dist/Ambivid-3.0.0-firefox.zip`

## License

GNU General Public License v3.0. See [LICENSE](LICENSE).
