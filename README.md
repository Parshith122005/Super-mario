# Super Mario

A faithful recreation of the classic Super Mario Bros game built with HTML, CSS, and JavaScript.

## How to Play

- Use Arrow Keys or WASD to move Mario left/right and jump.
- Collect spinning coins for points.
- Avoid Goombas - jumping on them defeats them, but touching them ends the game.
- Jump on brick platforms to reach higher areas.
- Explore the endless world as levels increase in difficulty.

## Features

- Faithful Super Mario Bros design with Mario, Goombas, bricks, pipes, and coins
- Endless side-scrolling world with procedural generation
- Increasing difficulty: more enemies and faster gameplay as levels progress
- Physics-based platforming with gravity and collisions
- Score system and level tracking
- Win/lose conditions with restart functionality (Press R)

## Deployment

This is a static web game. Simply open `index.html` in any modern web browser to play.

No server required - can be hosted on any static hosting service like GitHub Pages, Netlify, etc.

## Controls

- Left/Right Arrow or A/D: Move Mario
- Up Arrow or Space: Jump
- R: Restart (when game over)

## Game Engine

Built from scratch with vanilla JS:
- Game loop with requestAnimationFrame
- Entity-component system
- Collision detection
- Input handling
- State management