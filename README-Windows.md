# Apprust for Windows

Apprust is currently a Windows-first prototype. macOS packaging is planned separately; no macOS build is included here.

## Current package status

This checkout contains source code only. It does not contain a compiled `.exe` or `.msi`. The local environment used to prepare it is missing the Microsoft C++ linker (`link.exe`), so a Windows installer could not be built here.

## Build locally

Install Node.js 18+, Rust, and the [Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/), including Microsoft C++ Build Tools and WebView2. In this folder, run:

```powershell
npm ci
npm run desktop:build
```

Look under `src-tauri/target/release/bundle/nsis/` for the setup `.exe` and `src-tauri/target/release/bundle/msi/` for the `.msi`.

## Build on GitHub

After this project is pushed as the root of a GitHub repository, run **Actions → Windows installer → Run workflow**. The workflow uploads an `Apprust-Windows.zip` artifact containing the Windows installer(s) and this README. No GitHub repository or release artifact has been created from this checkout.
