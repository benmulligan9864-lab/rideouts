# RIDEOUT — Electric Sessions

A 2D side-view / pseudo-depth electric dirt bike game prototype. The only vehicle categories are Sur-Ron, Stark VARG and a generic electric freeride bike.

## Run locally
1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm start`.
4. Visit `http://localhost:3000`.

## Deploy with GitHub + Render
GitHub stores the source; Render runs the Node server. GitHub Pages alone will not run the multiplayer API.

1. Create a GitHub repository and upload all project files to its root.
2. In Render, create a New Web Service and connect the repository.
3. Runtime: Node
4. Build command: `npm install`
5. Start command: `npm start`
6. Deploy and use the Render URL as the game website.

## Included
- 2D pseudo-depth riding scene with parallax scenery, perspective road, ramps and foreground elements
- 15 selectable environments: underpass, sunset beach, highway, pine forest, desert mesa, rooftops, riverwalk, snow park, industrial yard, downtown, cliffside road, plaza, mountain pass, rainy streets and quarry
- Three electric bike choices: Sur-Ron Light Bee, Stark VARG and generic electric freeride bike
- Custom colours for body, forks, rims, seat, decals and swingarm
- Graphics packs and selectable handlebars, tyres, lights, rear setup, pegs and extras
- Rider helmet, jersey, pants, gloves, name and number customisation
- Save build locally and randomise build
- Room-code multiplayer prototype (up to 8 players)

## Controls
- A / D or left / right arrows: ride
- W / Up / Space: jump
- Hold Shift while airborne: spin trick
- Reset Run: restart the current run

## Prototype notes
The game is a 2D canvas prototype with layered scenery to create a sense of depth; it is not a full 3D game. Multiplayer currently relays player positions over short HTTP polling and keeps room state in server memory. A restart/redeploy clears rooms. A future production version should use WebSockets, authoritative physics, persistent accounts, server-side validation and better collision handling.
