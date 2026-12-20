# Apprust

Apprust is an AI-focused 3D modeling prototype, separate from the anatomy atlas in the parent repository. It uses Tauri 2 with a Rust command layer and a React/Three.js viewport.

**Platform status:** Windows-first development build. macOS is planned next and is not included or tested yet. No Windows installer is included in this source checkout; the GitHub Actions workflow builds Windows installers on pushes to `main` and uploads them as an `Apprust-Windows` artifact.

## What works in this prototype

- Orbit, zoom, and inspect a live 3D scene.
- Add and select cubes, spheres, cylinders, and toruses.
- Edit object names, position, rotation, scale, and material colors; delete objects.
- Draft a few multi-part concepts from prompts such as “a friendly robot,” “a tree,” “a chair,” or “a car.”
- Export the current scene as a binary glTF (`.glb`) file.

**AI status:** Prompt drafting currently uses small, deterministic local recipes implemented in Rust (and mirrored for browser preview). It is not generative AI and does not call an AI provider. This keeps the prototype usable without credentials, network access, or sending prompts elsewhere. A real text-to-3D model/provider still needs to be selected and integrated.

## Run in a browser

Prerequisites: Node.js 18 or newer.

```powershell
npm install
npm run dev
```

## Run as a Windows desktop app

Install Rust and the Windows build prerequisites described in the [Tauri prerequisites guide](https://v2.tauri.app/start/prerequisites/), including the Microsoft C++ build tools. From this directory:

```powershell
npm run desktop:dev
```

Create Windows installers:

```powershell
npm run desktop:build
```

The NSIS `.exe` and `.msi` installers are created under `src-tauri/target/release/bundle/`. The GitHub Actions workflow in `.github/workflows/build-windows.yml` bundles those installers and this README into an `Apprust-Windows.zip` artifact.

See [`README-Windows.md`](./README-Windows.md) for Windows build and distribution notes.

## macOS

macOS support is planned. Build and test on a Mac with the [macOS Tauri prerequisites](https://v2.tauri.app/start/prerequisites/); Windows cannot produce or validate a signed macOS release. Distribution also requires Apple signing/notarization setup.

## Project layout

- `src/` — React editor, Three.js viewport, and browser-preview prompt recipes.
- `src-tauri/` — Rust desktop shell and local prompt-to-scene recipes.
