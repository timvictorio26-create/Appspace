# ARViewer — QR-based 3D / AR Model Viewer

A progressive web app for sharing 3D models via QR codes and viewing them in
augmented reality, in the spirit of [arscanner.com](https://arscanner.com/):
**scan a QR code → load the 3D model → place it in your real space.**

The app lives in [`docs/`](docs/) so it can be served directly by GitHub Pages.

## Features

- **Upload & manage models** (`index.html`) — drop in GLB, GLTF, OBJ, FBX or STL
  files. Each model is stored locally in IndexedDB, gets an auto-rendered 3D
  thumbnail, and a shareable QR code.
- **Publish to GitHub** — connect a fine-grained Personal Access Token and the
  model file is committed to the repo so its QR code works for anyone (served
  via GitHub Pages).
- **QR-anchored AR scanner** (`scanner.html`) — opens the camera, detects
  ARViewer QR codes with [jsQR](https://github.com/cozmo/jsQR), and overlays the
  3D model pinned to the QR code in the live camera feed using the device
  gyroscope (Three.js).
- **"View in your space" AR** (`ar.html`) — uses Google
  [`<model-viewer>`](https://modelviewer.dev/) to place the model on a real-world
  surface via native AR (WebXR / Android Scene Viewer / iOS Quick Look). Reached
  from the model library, from the viewer, and directly from the scanner after a
  QR code is detected. *(GLB/GLTF models.)*
- **Orbit viewer** (`viewer.html`) — inspect a single model with orbit / pinch /
  pan controls (Three.js).
- **Installable PWA** — manifest + service worker for offline-friendly use.

## How it works (the arscanner-style flow)

1. Upload a model and print/show its QR code.
2. On a phone, open **Scanner** and point it at the QR code — the model appears
   anchored to the code in the camera view.
3. Tap **Place in your space** to switch to native AR and drop the model onto
   the floor, walk around it, and scale it.

## Project layout

```
docs/
  index.html        Model manager (upload, library, QR generation)
  scanner.html      Live camera QR-anchored AR scanner
  viewer.html       Three.js orbit viewer
  ar.html           model-viewer "place in your space" AR
  manifest.json     PWA manifest
  sw.js             Service worker
  css/style.css
  js/
    app.js          Upload, library, QR codes, GitHub publishing UI
    scanner.js      Camera + jsQR detection + Three.js overlay
    viewer.js       Orbit viewer
    ar.js           model-viewer AR handoff
    db.js           IndexedDB storage
    github.js       GitHub Contents API publishing
    thumbnail.js    Offscreen 3D thumbnail rendering
  models/           Published model files
```

## Deploying

Enable **GitHub Pages** for this repo with the source set to the `docs/` folder.
Model publishing and shareable QR links are currently configured to target the
`timvictorio26-create/Arviewer` repository (see `docs/js/github.js`); update
`REPO_OWNER` / `REPO_NAME` there if you want uploads to commit elsewhere.

## Notes & limitations

- Native AR placement (`ar.html`) requires GLB/GLTF. iOS Quick Look additionally
  needs a USDZ asset to launch AR; without one, iOS falls back to the in-page 3D
  viewer while Android (Scene Viewer / WebXR) works with the GLB directly.
- The scanner requires a camera and motion-sensor permission, and must be served
  over HTTPS (GitHub Pages qualifies).
