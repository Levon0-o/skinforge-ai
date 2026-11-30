# SKINFORGE AI

A Minecraft skin creation studio. The repository is the source of truth; Vercel can deploy the `main` branch automatically.

## Current status

**Alpha foundation (0.1.0)**

- Next.js + TypeScript application shell.
- Dark, responsive skin-studio interface.
- Prompt input and quick-start presets.
- Slim / classic arm-model selection in the UI.
- Local 64×64 PNG texture draft and export.
- Initial Java skin UV texture layout.

The current texture builder is deliberately a **local placeholder**, not an AI model. It does not yet produce a complete polished skin or implement a real 3D preview. AI generation, full UV validation, accurate arm-model mapping, 3D rendering, accounts and saved collections are planned next.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

No API keys are required for the current local prototype. Future model credentials must be stored as server-side environment variables in Vercel and must never be exposed with a `NEXT_PUBLIC_` prefix.

## Deployment

Import this repository into Vercel and use the default Next.js settings. Deployments from `main` can be enabled through the Vercel Git integration.
