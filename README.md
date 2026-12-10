# Lighthouse — landing page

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

## The page guide

The cursor that follows you down the page lives in `src/guide/`. It's one fixed overlay
(`GuideLayer.tsx`) that, every frame, picks the waypoint nearest the reading line and springs to it.
Sections opt in by spreading `guide({...})` onto an element:

```tsx
<a href="#download" {...guide({ label: "Start here", ring: true, radius: 30 })}>Download</a>
```

| mode    | what it does |
| ------- | ------------ |
| `point` | rests on the element and breathes (default) |
| `trace` | sweeps along the top of a line of text |
| `orbit` | circles a number or object |
| `tour`  | hops between children marked with `guideStop()` |
| `type`  | types a question into a purple Ask pill |
| `dock`  | parks exactly on a slot (the CTA's "Your next step" cursor) |

Optional `hover` / `done` labels react when the visitor hovers or clicks the target themselves.
The guide respects `prefers-reduced-motion`, can be switched off from the footer, and remembers that choice.

## Still to fill in

- FAQ "What does the AI receive?" still shows the design's `[TEAM TO CONFIRM …]` placeholder.
- Download buttons scroll to the CTA; there is no installer URL yet.
- Instagram / YouTube links are `#`; GitHub points at the org.
