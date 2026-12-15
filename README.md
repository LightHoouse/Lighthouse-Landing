# Lighthouse — landing page

**[Visit Lighthouse at lighthousee.my.id](https://lighthousee.my.id/)**

Marketing site for **Lighthouse**, a Windows app that gives every student in a computer lab a guide cursor: press Alt+L, ask, and a blue cursor points at the next control. It never clicks for you.

Built from the Figma file *GDGITB_Lighthouse › Landing Page / v2*.

## Stack

- React 19 + TypeScript, Vite
- Tailwind CSS v4 (design tokens in `src/index.css` under `@theme`)
- [Motion](https://motion.dev) for animation
- Quicksand via `@fontsource/quicksand`

## Develop

```bash
pnpm install
pnpm dev            # add --host <ip> to expose on a network interface
pnpm build          # type-check + production build to dist/
```

## Deploy

Every push to `main` runs [CI](.github/workflows/ci.yml): install, type-check and build, then a Docker image to
GHCR, then `scripts/deploy.mjs` asks Coolify to deploy that exact commit and checks that the public site and its
bundle load. Pull requests run the build only. Coolify's own auto-deploy is off, so a commit that fails the build
is never published.
## The page guide

There is exactly one guide cursor on the page. It lives in `src/guide/`:

- `GuideLayer.tsx`: the engine. It picks the waypoint nearest the reading line and plays that waypoint's script.
  It flies along curved (cubic Bézier) paths, carrying its momentum if it changes its mind mid-air, and banks
  the arrow into the direction of travel before swinging back upright to point. Labels type in letter by letter
  and backspace before the next line. Everything is in page coordinates, so scrolling carries the cursor
  instead of a spring chasing it.
- `scripts.ts`: the choreography. Each waypoint has a list of steps: where to fly, what to say, whether to
  outline the target, and an optional `loop` / `nudge` flourish.
- `guide.ts`: `guide(id)` marks a waypoint, and `part(name)` marks something inside it that a step can fly to.

```tsx
<div {...guide("features-guide")}>
  <div {...part("tool-1")} /> …
</div>
```

```ts
"features-guide": {
  loop: true,
  steps: [
    { to: "tool-1", ring: 6, say: "Click the pen icon (1/4)" },
    { to: "tool-2", ring: 6, say: "Click the shapes icon (2/4)" },
  ],
},
```

Scripts can also set `hover` and `done` lines that play when the visitor hovers or clicks the waypoint themselves.
The guide respects `prefers-reduced-motion`, can be switched off from the footer, and remembers that choice.

## Still to fill in

- FAQ "What does the AI receive?" still shows the design's `[TEAM TO CONFIRM …]` placeholder.
- Download buttons scroll to the CTA; there is no installer URL yet.
- Instagram / YouTube links are `#`; GitHub points at the org.
