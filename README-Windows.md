# Apprust for Windows

Apprust is currently a Windows-first prototype. macOS packaging is planned separately; no macOS build is included here.

## Current package status

This checkout contains source code only; it does not contain a compiled `.exe` or `.msi`. The Windows installer workflow runs on GitHub Actions and uploads an `Apprust-Windows` artifact when it succeeds. macOS packaging is planned separately; no macOS build is included here.

## Build locally

Install Node.js 18+, Rust, and the [Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/), including Microsoft C++ Build Tools and WebView2. In this folder, run:

```powershell
npm ci
npm run desktop:build
```

Look under `src-tauri/target/release/bundle/nsis/` for the setup `.exe` and `src-tauri/target/release/bundle/msi/` for the `.msi`.

## Build on GitHub

In [the Apprust repository](https://github.com/Sourajit4040/apprust), open **Actions → Windows installer → Run workflow** to start a build manually. The workflow also runs on pushes to `main`. Once a run succeeds, download the `Apprust-Windows` artifact; it contains `Apprust-Windows.zip` with the Windows installer(s) and these READMEs. The ZIP is a workflow artifact, not a GitHub Release.
