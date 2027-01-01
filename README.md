# Crucible Interferometer

A 2D optical wave-interference puzzle game built with vanilla HTML, CSS, and ES-module JavaScript.

## Concept

Guide coherent light beams across an optical bench using mirrors, 50/50 beam splitters, and phase shifters to achieve constructive interference at the target detector.

## Project Structure

```text
.
├── index.html          # Main application shell & HUD
├── css/
│   └── styles.css      # Optical bench styling and layout
├── js/
│   ├── config.js       # Grid, direction, and component constants
│   ├── levels.js       # Crucible puzzle definitions
│   ├── optics.js       # Ray/wave-phase propagation and interference math
│   ├── renderer.js     # 2D Canvas rendering
│   ├── game.js         # Game state and interaction controller
│   └── main.js         # Entry point & DOM event bindings
└── .gitignore
```

## Local Development

Serve the project directory over HTTP (required for ES modules):

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
