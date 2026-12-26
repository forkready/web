# forkready web

**A public board showing how ready the Stellar ecosystem appears for the next network upgrade.**

[![CI](https://github.com/forkready/web/actions/workflows/ci.yml/badge.svg)](https://github.com/forkready/web/actions/workflows/ci.yml) [![Malware check](https://github.com/forkready/web/actions/workflows/malware.yml/badge.svg)](https://github.com/forkready/web/actions/workflows/malware.yml) ![Status](https://img.shields.io/badge/status-early%20version-yellow.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** the site is online at **[forkready.github.io/web](https://forkready.github.io/web/)** with real results, renewed every day. The main project is [forkready/forkready](https://github.com/forkready/forkready).

![The first page of the site, with invented sample results](docs/screenshot.png)

*The first page, built from invented sample results.*

## Why this exists

Before each vote on an upgrade, the same question comes up: is everyone ready? [forkready](https://github.com/forkready/forkready) will collect the answers, and this site will put them on one page that anyone can read and share.

## Try it

You need [Node.js](https://nodejs.org) 22.18 or newer. There is nothing to install.

```bash
git clone https://github.com/forkready/web forkready-web
cd forkready-web
npm run build
```

Open `dist/index.html` in a browser. Here the results are invented, and every page says so.

### With real results

You also need [Go](https://go.dev/dl/) 1.25 or newer. Start in the folder above this one:

```bash
git clone https://github.com/forkready/forkready
(cd forkready && go run ./cmd/forkready check --json --list projects.txt) > results.json
cd forkready-web
npm run build -- --results ../results.json --checked-at "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

[publish.yml](.github/workflows/publish.yml) does this every day and puts the result online. If anything fails, the old site stays, and its pages say how old they are.

## The pages

| Page | What it shows |
|---|---|
| Board | Every listed project, its result, a filter for the three results, and the upgrade date with its source |
| Upgrade | Which versions are needed and where that is written |
| Project (planned) | More detail: every version found, and what to update |

## How it fits together

```mermaid
flowchart LR
    A[Public code] --> B[forkready]
    C[Upgrade rules] --> B
    B -->|JSON| D[web]
    D --> E[Teams and validators]
    E -->|our entry is wrong| F[Correction issue]
```

## Decisions and why

- **No ranking.** The board helps teams get ready. A league table would make them hide.
- **"Appears" stays in every label.** Public code may differ from what a team runs.
- **"Unknown" is not "not ready".** They look different and are counted separately, because mixing them would mislead validators.
- **Every entry links to the file it came from.** A team can check our work in one click.
- **Sorted by name.** Sorting by result would turn the board into a ranking.
- **No framework.** A visitor gets plain pages, and a contributor can read the whole program in an hour. Development uses TypeScript and nothing else.
- **Unknown values stop the build.** If the main tool changes its output, we keep the old page and do not publish a wrong one.

## What works and what does not

| Works | Not yet |
|---|---|
| The board and a page about the upgrade | A page for each project |
| Pages that work without JavaScript, with a keyboard, on a phone, and in light and dark | A test with a real screen reader |
| A warning when the results are more than a few days old | An automatic accessibility check |
| Text from results is always escaped, and no script from another site can run | More languages |

## Project structure

```text
src/pages.ts     what each page says; most work happens here
src/site.ts      name, menu and links
src/layout.ts    the frame around every page
src/html.ts      builds HTML and escapes every value
src/check.ts     checks the results of the main tool
src/build.ts     writes the files
public/          styles and one small script
sample/          invented results, the same as the main tool's own sample
test/            rules for every page, and rules for what this site may say
```

## Tests

```bash
npm run check
npm test
```

The tests build every page and check it: values are escaped, links work, and the site never says more than the main tool does. GitHub also checks that the sample here equals the sample of the main tool.

## Roadmap

| Stage | Work |
|---|---|
| 1 (done) | Board and upgrade page, from saved results |
| 2 (done) | Publish the real results every day |
| 3 | Search and filters |
| 4 | History, to compare one upgrade with the next |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short: pick an open issue, say you are taking it, keep the pull request to that one issue, and include a test.

We plan to apply to the [Stellar Wave on Drips](https://www.drips.network/wave/stellar), where contributors earn points for finished issues. **This repository is not listed there yet.** Until it is, contributions are welcome but earn no Drips points.

## Security

Please do not open a public issue about a security problem. [SECURITY.md](SECURITY.md) explains what to do.

## Related projects

This is one of six open-source projects that help people check whether the Stellar software they depend on is safe. Each one works alone.

| Project | Problem it looks at |
|---|---|
| [impostorwatch](https://github.com/impostorwatch/impostorwatch) | Fake packages that imitate official ones |
| [auditmatch](https://github.com/auditmatch/auditmatch) | Audited code that changed after the audit |
| [domainwarden](https://github.com/domainwarden/domainwarden) | Project websites taken over by attackers |
| [ledgersentry](https://github.com/ledgersentry/ledgersentry) | Ledger data that no longer adds up |
| [contractcontact](https://github.com/contractcontact/contractcontact) | Contracts with no way to reach their owner |

## License

[Apache License 2.0](LICENSE)
