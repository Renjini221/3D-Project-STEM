# my stem 3d thing

made this for hack club's Polygon YSWS! its 3 little interactive 3d pages, each one built with three.js and showing a real math/physics/chemistry concept instead of just random shapes floating around.

## what it actually is

| page | subject | what it shows |
|---|---|---|
| [`math.html`](math.html) | math | the golden ratio (about 1.618) - shapes grow bigger by that amount each step and are placed at the golden angle (137.5 degrees), same pattern as sunflower seeds and shells in real life |
| [`physics.html`](physics.html) | physics | orbital mechanics - 4 planets orbiting a star, and the closer ones actually move faster, following kepler's 3rd law |
| [`chemistry.html`](chemistry.html) | chemistry | a water molecule (H2O) model using the real 104.5 degree bond angle, with the bonds actually vibrating like a real molecule does |

`index.html` is just the little landing page that links to all 3.

## how to run it

Just Visit:https://3-d-project-stem.vercel.app/

## features

- drag to rotate the camera, scroll to zoom - on every page
- math page: click "add next shape" to build the spiral step by step, watch the actual angle/radius/scale numbers update live on the right, then hit EXPLODE for a physics-based explosion (gravity + tumbling + fade out), plus a lil tony stark meme popup lol
- physics page: speed up or slow down time and watch the inner planet lap the outer ones, cause thats literally how orbits work
- chemistry page: toggle the molecule's vibration on/off, and see the actual bond angle info

## how its built

- plain HTML/CSS/JS, no frameworks, no build tools
- three.js (r128) for all the 3d stuff, loaded from a CDN
- `common.js` has the shared stuff (textures, camera drag controls, base scene setup) so i wasnt copy pasting the same code into all 3 pages
- `common.css` has the shared styling (buttons, panels, nav bar)
- all textures are generated on the fly using canvas (grid pattern, sun surface, planet bands, atom speckles) - no external image files needed except the meme

## folder structure

```
3D-Project-STEM/
├── index.html       - landing page
├── math.html        - golden ratio spiral
├── physics.html      - orbital mechanics
├── chemistry.html    - water molecule
├── common.js         - shared three.js utilities
├── common.css        - shared styles
└── tonystark.png      - meme image for the explode button
```
## Gallery
![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)
## made for

hack club's polygon program (https://polygon.hackclub.com) - build a 3d website with three.js, get a grant for movie tickets

---
made by me, three.js is genuinely hard but kinda fun once it clicks lol
