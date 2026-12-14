# xav.dev

My portfolio website as a front-end developer, presented through a
terminal-style interface. Navigate using CLI commands instead of traditional UI.

![License](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)
![Node](https://img.shields.io/badge/node-%3E%3D22.0.0-green)
![pnpm](https://img.shields.io/badge/pnpm-%3E%3D10-orange)

**Live:** [xav.dev](https://xav.dev)

## Homepage

The `welcome` command renders the homepage: a scrollable page inside the
terminal.

- **Hero** — who I am and what I do
- **Career** — one teaser per project at Bell Canada, Renault Digital and
  Yanport; a "read more" dialog opens the full story of each project
- **How I build** — the principles behind my work
- **Tech Stack** — the fifteen technologies I work with
- **References** — words from colleagues
- **Contact** — availability and how to reach me

The same content is also rendered invisibly in the page (`StaticOutput`) for
search engines and screen readers.

## Commands

| Command      | What it does                              |
| ------------ | ----------------------------------------- |
| `welcome`    | Introduction — the full homepage          |
| `whoami`     | About me — bio, skills, GPG key           |
| `resume`     | View/download my CV                       |
| `contact`    | Email, social links, messaging            |
| `build-info` | Build timestamp and deployment info       |
| `help`       | List all commands                         |

`ls`, `cd`, `cat` and `pwd` browse a snapshot of this repository's source.

**Keyboard:** `Tab` for autocomplete, `↑↓` for history, `Ctrl+C` to cancel.

## Tech Stack

| Layer     | Tools                                |
| --------- | ------------------------------------ |
| Framework | Next.js 15 (static export), React 19 |
| Styling   | Tailwind CSS 4, @nipsys/lsd          |
| State     | Nanostores                           |
| i18n      | next-intl (EN/FR)                    |
| Testing   | Vitest                               |

## Getting Started

**Requirements:** Node.js ≥22, pnpm ≥10

```bash
git clone https://github.com/nipsysdev/site.git
cd site
git submodule update --init --recursive  # Resume PDFs
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000).

## Scripts

| Command          | Description               |
| ---------------- | ------------------------- |
| `pnpm dev`       | Development server        |
| `pnpm build`     | Production build → `out/` |
| `pnpm test:unit` | Run tests                 |
| `pnpm lint`      | Lint with Biome           |

## Architecture

```
src/
├── app/[locale]/      # Pages (en, fr)
├── components/
│   ├── terminal/      # Terminal emulator
│   ├── home/          # Homepage sections
│   └── cmd-outputs/   # Command output components
└── stores/            # Nanostores state
```

## Deployment

Push to `main` triggers GitHub Actions: lint → test → build → publish to IPNS →
pin to 4EVERLand.

## License

[GPL-3.0-or-later](LICENSE)
