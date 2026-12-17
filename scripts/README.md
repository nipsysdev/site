# Aurora asset scripts

These scripts regenerate the pre-rendered aurora assets shipped in the repo.
Nothing here runs during the site build; run them only when the aurora design
changes, then commit the regenerated assets. The theme colors they bake in
come from `src/constants/theme-tokens.json` (the same tokens the site's theme
constants read), so a theme change reaches regenerated assets through that
file.

## Dependencies

Python packages (versions are pinned in `scripts/requirements.txt`):

    python3 -m pip install -r scripts/requirements.txt

Node: `playwright-core` resolvable from the repo root plus a chromium build
(`npx playwright install chromium`), and `ffmpeg` on PATH for the final encode.

## Tests

The scripts carry a pytest suite in `scripts/tests/`. Run it with the repo
virtualenv (dependencies from `requirements.txt` + `requirements-dev.txt`):

    python3 -m venv .venv-scripts
    .venv-scripts/bin/pip install -r scripts/requirements.txt -r scripts/requirements-dev.txt
    .venv-scripts/bin/python -m pytest scripts/tests

CI runs the same three lines in the `test` job of `.github/workflows/ci.yml`.

## Hero video: `public/aurora/aurora-ready.webm`

1. Render the timeline frames (playwright-core, chromium):
   `node scripts/aurora-render-frames.mjs /tmp/aurora-frames 30 0 360`
2. Turn them into the seamless loop (numpy + Pillow):
   `python3 scripts/aurora-compose-loop.py /tmp/aurora-frames /tmp/aurora-loop 30 12 2`
3. Encode with ffmpeg — the exact command is in the header of
   `scripts/aurora-render-frames.mjs`.

## Social image: `public/og-image.png`

    python3 scripts/make-og-image.py            # generate
    python3 scripts/make-og-image.py --check    # verify inputs and fonts only

Composites the static aurora frame (`public/aurora/aurora-static.webp`) with
the site's real Ubuntu fonts (`public/fonts/*.woff2`), so it always matches
what the homepage renders.

`aurora-static.webp` itself is exported from the same render harness as the
hero video; see step 4 in the header of `scripts/aurora-render-frames.mjs`.
