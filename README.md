# ilai-autonomy-dist

The built, installable copy of **Ilai Autonomy** — the `autonomy` extension (Jira bugs worked end to end on Ilai Lab) — for Ilai.

Install it on a device with `ilai-agent ext install git:github.com/praveenfff/ilai-autonomy-dist` (or Settings › Devices › the device › Extensions › From GitHub: `git:github.com/praveenfff/ilai-autonomy-dist`). It depends on Lab (`depends.lab`: `~0.1.1`), which Ilai resolves from the installed Lab package.

The source is [praveenfff/ilai-autonomy](https://github.com/praveenfff/ilai-autonomy), private, in its `extension/` folder; this repository holds only what `extension/scripts/build-dist.mjs` builds from it (`main.mjs`, `cli.mjs`, the manifest, `chat/`, `runner-bundle/`, `runner-pin.json`, this README, `LICENSE` and `.gitignore`).

## How Autonomy loads Lab

Autonomy bundles the Lab modules it imports through `../lab/public/*`. Ilai checks the installed Lab service against the manifest's `depends.lab` range. No `kit.extension("lab")` call is used at runtime.

This build bundles the pinned QE reproduction runner (runner 32, tag `runner-v32`) in `runner-bundle/`, taken from the working tree of the runner repository and verified file by file against `runner-pin.json`, `VERSION` and `PINS`.

## Licence

Proprietary. Copyright (c) 2026 Praveen Manick. All rights reserved. No use, copy, modification or distribution except with written permission. See `LICENSE`.
