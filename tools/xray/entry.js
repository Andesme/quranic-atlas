// Builds xray/xray.js, the player for scenes made in X-ray Particle Studio (.xray), with its own three.js r180 beside the r128 of the site.
//   npm i three@0.180.0 esbuild
//   npx esbuild tools/xray/entry.js --bundle --minify --format=iife --global-name=XRAY --legal-comments=eof --outfile=xray/xray.js
// A scene file goes into scenes/<id>-x.json with tools/xray/pack.py; xray-player.js is kept as the studio exports it.
export { XrayParticles, XrayRenderer, unpack } from './xray-player.js';
export { WebGLRenderer, LinearSRGBColorSpace, PerspectiveCamera, Vector3 } from 'three';
