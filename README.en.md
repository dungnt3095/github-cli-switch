# GitHub CLI Switch

[Tiếng Việt](README.md) · **English**

A desktop app for switching between GitHub accounts and managing repositories with the [GitHub CLI](https://cli.github.com), on Linux, Windows and macOS. Free and open source under the [MIT license](LICENSE).

## Features

- **Multiple accounts:** sign in inside the app, switch with one click, keep a separate `user.name` / `user.email` per account, remove an account from the machine.
- **Repositories:** search, filter, pin; clone into a folder you choose; open the folder or open it in VS Code; delete a clone (moved to the trash, with a warning about unpushed work).
- **Create repositories:** create an empty one, or publish a folder from your machine. The app shows how many files will be pushed and warns about files that look like secrets (`.env`, private keys...).
- **gh commands:** a described command list, pre-filled with the selected repository, run inside the app.
- **Built-in terminal:** Git Bash / shell in the repository folder, with adjustable height.
- **Two languages:** Vietnamese and English.

## Install

Releases live at `dungnt3095/github-cli-switch`. Download an installer from **Releases**, or use a command (the script also installs `git` and `gh` if missing).

**Ubuntu / Debian**

```bash
curl -fsSL https://raw.githubusercontent.com/dungnt3095/github-cli-switch/main/scripts/install.sh | sudo REPO=dungnt3095/github-cli-switch bash
```

**macOS** (requires [Homebrew](https://brew.sh))

```bash
curl -fsSL https://raw.githubusercontent.com/dungnt3095/github-cli-switch/main/scripts/install.sh | REPO=dungnt3095/github-cli-switch bash
```

**Windows** (PowerShell, requires `winget`)

```powershell
$env:REPO="dungnt3095/github-cli-switch"; irm https://raw.githubusercontent.com/dungnt3095/github-cli-switch/main/scripts/install.ps1 | iex
```

| System           | File in Releases                                      |
| ---------------- | ----------------------------------------------------- |
| Ubuntu, Debian   | `.deb`                                                |
| Fedora, openSUSE | `.rpm` (needs the official gh repository)             |
| Other Linux      | `.AppImage` (install `git` and `gh` yourself)         |
| Windows          | `-setup.exe`                                          |
| macOS            | `.dmg` (`aarch64` for Apple silicon, `x64` for Intel) |

> The installers are not code-signed. Windows SmartScreen will warn (**More info → Run anyway**). macOS blocks a `.dmg` downloaded with a browser (**System Settings → Privacy & Security → Open Anyway**).

To install a `.deb` you built yourself: `sudo ./scripts/install.sh path/to/file.deb`

## Development

Requires [Node.js](https://nodejs.org) 22.18+, [Rust](https://rustup.rs), `git`, `gh` and the [Tauri prerequisites](https://tauri.app/start/prerequisites/). On Ubuntu:

```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev patchelf
```

```bash
npm ci
npm run dev       # run in development
npm run build     # package for the current system
npm run check     # format, lint, type check, tests
npm run audit     # find vulnerable libraries (needs cargo-audit)
npm run outdated  # list available updates
```

Each system's installer must be built on that system, so GitHub Actions builds all three.

## CI/CD

| File                                 | Purpose                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `.github/workflows/ci.yml`           | Checks on Linux, Windows and macOS for pushes to `main` and pull requests      |
| `.github/workflows/dependencies.yml` | Weekly: npm and Rust vulnerability scan, available updates, command list vs gh |
| `.github/dependabot.yml`             | Opens pull requests for library upgrades                                       |
| `.github/workflows/release.yml`      | Pushing a `v*` tag builds the installers into a draft Release                  |

To release: bump the version in `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json`, then:

```bash
git tag v0.7.0 && git push origin v0.7.0
```

When Actions finishes, review the draft under **Releases** and press **Publish**. The install commands above only work once the repository is public and a Release is published.

## Layout

```
src/                React + shadcn UI
  components/       panels and dialogs
  hooks/            state and actions
  lib/              backend calls, terminal, storage
  locales/{vi,en}/  translations
  data/commands/    gh command list
src-tauri/core/     Rust logic: accounts, git, repos, terminal
src-tauri/src/      Tauri commands between the UI and core
scripts/            install scripts
test/               tests
```

Source files are limited to 150 lines. Visible text belongs in `locales`; a test fails on hardcoded text.
