# SKINFORGE

A Minecraft skin texture workshop built around a pixel-first editing surface.

## Current build

- Responsive three-column pixel editor layout.
- Local, rule-based 64×64 starter texture painter.
- Alex (slim) and Steve (classic) arm selection.
- Click-to-paint pixel editing with a selectable colour palette.
- PNG export of the current edited 64×64 canvas.
- No account system or external AI service is connected yet.

## Important limitations

The starter texture builder interprets only a small set of prompt keywords. It is not an AI image-generation system and does not reliably understand arbitrary character descriptions. The current UV painter is an early prototype and still needs comprehensive validation against Minecraft Java's skin format and testing in-game. There is no 3D character preview yet.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security

Keep future model-provider credentials on the server in Vercel environment variables. Never expose private keys through a `NEXT_PUBLIC_` variable.
