# PR Demos (`LemonNekoGH/pr-demos`)

Interactive, zero-build visual playgrounds explaining root causes, historical code evolution, and fixes for open-source pull requests.

Every demo directory works both as:
- **Instant Static Page (GitHub Pages)**: `https://lemonnekogh.github.io/pr-demos/<owner>/<repo>/pr-<number>/`
- **Editable Sandbox (CodeSandbox)**: `https://codesandbox.io/s/github/LemonNekoGH/pr-demos/tree/main/<owner>/<repo>/pr-<number>`

## Directory

| Pull Request | Summary | Live Playground | CodeSandbox |
| --- | --- | --- | --- |
| [`yet-another-ai/deskfleet#1153`](https://github.com/yet-another-ai/deskfleet/pull/1153) | Why subtracting 1 calendar month from a wall-clock TURN billing anchor passed for 58 days (`Nov 3` – `Dec 30`) before failing on `Dec 31`, and how future-anchor support (`#725`) + controllable clocks solve it. | [Open Demo](https://blog.remon.moe/pr-demos/yet-another-ai/deskfleet/pr-1153/) | [Open in CodeSandbox](https://codesandbox.io/s/github/LemonNekoGH/pr-demos/tree/main/yet-another-ai/deskfleet/pr-1153) |
| [`yet-another-ai/deskfleet#1143`](https://github.com/yet-another-ai/deskfleet/pull/1143) | Interactive single-queue vs dual-lane IndexedDB cache simulator showing read-only fast-lane bypass (`119.7 ms` → `2.8 ms`), same-session write coalescing (`29` puts → `1`), and anti-zombie delete shields. | [Open Demo](https://blog.remon.moe/pr-demos/yet-another-ai/deskfleet/pr-1143/) | [Open in CodeSandbox](https://codesandbox.io/s/github/LemonNekoGH/pr-demos/tree/main/yet-another-ai/deskfleet/pr-1143) |
| [`yet-another-ai/deskfleet#1151`](https://github.com/yet-another-ai/deskfleet/pull/1151) | Live raw-byte CSV `TextDecoder` lens (`UTF-8`, `GB18030`, `Shift_JIS`, `Windows-1252`, plus `0x00` binary guard) and single-row CSV header-swallowing visualizer. | [Open Demo](https://blog.remon.moe/pr-demos/yet-another-ai/deskfleet/pr-1151/) | [Open in CodeSandbox](https://codesandbox.io/s/github/LemonNekoGH/pr-demos/tree/main/yet-another-ai/deskfleet/pr-1151) |
