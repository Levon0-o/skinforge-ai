# SKINFORGE

A Minecraft skin texture workshop built around a pixel-first editing surface.

## Current build

- Responsive pixel-editor workstation with a split texture and player-preview layout.
- Local, rule-based 64×64 starter texture painter.
- Interactive 3D Minecraft player preview powered by skinview3d.
- Drag-to-rotate and scroll-to-zoom controls in the player preview.
- Alex (slim) and Steve (classic) model selection.
- Click-and-drag pixel painting with a selectable colour palette.
- Live 3D preview refreshes after a paint stroke is completed.
- PNG export of the current edited 64×64 canvas.
- No account system or external AI service is connected yet.

## Important limitations

The starter texture builder interprets only a small set of prompt keywords. It is not an AI image-generation system and does not reliably understand arbitrary character descriptions. The UV painter is still an early prototype and needs comprehensive validation against Minecraft Java's skin format and testing in-game. The 3D viewer displays the supplied texture, but it does not validate whether every painted UV region is correct.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security

Keep future model-provider credentials on the server in Vercel environment variables. Never expose private keys through a `NEXT_PUBLIC_` variable.
