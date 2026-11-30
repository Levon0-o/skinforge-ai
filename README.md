# SKINFORGE

A Minecraft Java skin workshop with AI-assisted texture generation, a 64×64 pixel editor, and an interactive 3D player preview.

## Current features

- Prompt-based AI texture generation through the OpenAI Images API.
- Server-side API route; the provider key is never sent to the browser.
- Generated output is converted to a 64×64 PNG using nearest-neighbour scaling.
- Interactive 3D player preview powered by skinview3d.
- Alex (slim) and Steve (classic) player models.
- Click-and-drag pixel painting with a selectable colour palette.
- PNG export of the edited texture.
- Local rule-based draft retained as a fallback/testing tool.

## Configure AI generation

AI generation requires an OpenAI API key managed by the project owner.

1. In the Vercel project, open **Settings → Environment Variables**.
2. Add `OPENAI_API_KEY` with the API key value.
3. Enable it for the Production and Preview environments as needed.
4. Redeploy the project.

Never use a `NEXT_PUBLIC_` prefix for this secret. Do not paste the key into source files, GitHub, or chat.

The generation route uses `gpt-image-2.5-sunburst`. Image generation may incur API usage charges and may require organization verification. The API key owner should review current usage and billing before enabling the feature.

## Important texture limitation

The image model generates a visual interpretation of the requested UV atlas, then the server resizes it to exactly 64×64 pixels. This guarantees the PNG dimensions, but it does **not** guarantee that every generated pixel lands on the correct Minecraft UV face. Always inspect the 3D preview and test exported skins in Minecraft. Pixel-level UV correction and iterative editing are future improvements.

The route has a small in-memory request throttle for the alpha build. It is not a substitute for durable production rate limiting or user authentication.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security

Keep model-provider credentials in server-side environment variables. Never expose private keys through client-side code.
