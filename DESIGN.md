# jkrumm.com: design

## Identity

The site inherits basalt-ui's identity: `src/styles/tokens.css` and `tokens.json` are generated from the flags in
`.basalt/manifest.json`, and `src/styles/global.css` gives each token its role on this site.

- **Palette flags:** `--accent` and `--vibrancy 2`: the site's sky blue from before basalt, at the strength it had.
- **Density:** the default.

## Direction

A borderless document: one identity rail, one column, whitespace and an ink ramp instead of boxes. The owner on
23 December 2026: "jkrumm.com should use Basalt UI, but I really kind of like the UI trajectory that we have, and I think and hope
that we can keep it this way." So a move to a basalt part keeps the page's layout, order and density; where a part would
change them, the part gets the missing option in basalt-ui first.

## Series

| Series | Token | Why it earned a hue |
|-|-|-|
| Contributions per day | `--chart-4` | the green a reader knows from GitHub |
| Tokens per day, by model family | `--chart-3`, `--chart-1`, ink, `--chart-2` | four families in one bar |

## Deviations

- one size ladder of its own (13, 14, 16, 20, 24 and 32 px) because the rail and the dense lists were set in it and he likes them
- no card surfaces in the page chrome because the site is borderless (`.claude/rules/layout.md`)
- the two hairlines of `.claude/rules/layout.md` and no third because separation is whitespace here
