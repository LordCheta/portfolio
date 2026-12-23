# Portfolio

My personal website. Every project on my CV is a small game, with the evidence for the work next to it. Built with SvelteKit, prerendered to static files, with a bridge game engine written in Rust.

## Develop

```bash
npm install
npm run dev
```

| Command               | What it does                                             |
| --------------------- | -------------------------------------------------------- |
| `npm run check`       | Type-checks the components                               |
| `npm test`            | Tests the rules of the ten TypeScript games              |
| `npm run test:engine` | Tests the Rust engine, including all 4,096 possible lies |
| `npm run engine`      | Rebuilds `src/lib/bridge.wasm` (needs Rust, see below)   |
| `npm run build`       | Writes the site to `build/`                              |
| `npm run preview`     | Serves the built site. Restart it after each build       |

`bridge.wasm` is committed, so a deploy does not need Rust. To rebuild the engine, run `rustup target add wasm32-unknown-unknown` once first.

## Where things are

| Path                     | What it holds                                            |
| ------------------------ | -------------------------------------------------------- |
| `src/lib/projects.ts`    | Every project: what I did, the game's text, the evidence |
| `src/lib/games/`         | One component per game                                   |
| `src/lib/games/logic.ts` | The rules of those games, with tests beside it           |
| `engine/`                | The Rust engine for the bridge game                      |
| `src/routes/cv/`         | The printable CV                                         |
| `src/app.css`            | Colours, type and shared styles                          |

## Add a project

1. Add an entry to `src/lib/projects.ts`.
2. Add its picture to `src/lib/Pic.svelte`.
3. Write the game in `src/lib/games/` and list it in `src/routes/play/[slug]/+page.svelte`.

## Deploy

Static assets on Cloudflare (`wrangler.jsonc`). Build command `npm run build`, output `build/`.
