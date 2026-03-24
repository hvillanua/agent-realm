# Agent Realm

A desktop app for monitoring and controlling a fleet of Claude AI agents. Agents appear as HoMM3-style hero sprites in a village with themed zones (Forge, Mine, Library, Tavern, Camp), and their visual behavior maps to real-time status from the Claude CLI.

Built with **Tauri v2** (Rust backend) + **Phaser 3** (TypeScript frontend). Uses Heroes of Might and Magic 3 sprites for terrain and heroes.

## Prerequisites

- **Node.js** (with npm)
- **Rust** (with Cargo)
- **Linux system dependencies:**
  ```bash
  sudo apt install pkg-config libwebkit2gtk-4.1-dev libgtk-3-dev \
    libayatana-appindicator3-dev librsvg2-dev patchelf
  ```

## Asset Setup

Sprite assets are not included in the repository. Download them from [The Spriters Resource — Heroes of Might and Magic 3](https://www.spriters-resource.com/pc_computer/heroes3/) and then run the build scripts to generate the tilesets:

1. Download **Heroes — Heroes Adventure** spritesheet and place it at:
   `public/assets/heroes/hero-spritesheet.png`

2. Download **Miscellaneous — Terrains** and extract. Then generate the terrain tileset atlas:
   ```bash
   npx tsx scripts/build-tileset.ts --source=/path/to/Terrains/bg/
   ```

3. Generate the village map:
   ```bash
   npx tsx scripts/build-village-map.ts
   ```

## Getting Started

```bash
# Install dependencies
npm install

# Run in development mode (hot-reload on port 1420)
npm run tauri dev

# Production build
npm run tauri build
```

## How It Works

- **Spawn agents** via the UI panel — each runs `claude` as a child process with `--output-format stream-json`
- **Agent status** (Starting, Working, Idle, Blocked, Done, Error) is parsed from NDJSON stdout in real-time
- **Sprites** move between zones and play animations based on status:
  - Starting → walk from Camp to assigned zone
  - Working → zone-specific animation (forge, desk, mine)
  - Idle → walk to Tavern
  - Done → return to Camp, celebrate
  - Error → sleep at Camp
- **Click** a sprite to inspect details and kill the agent
- **Fleet status bar** shows live counts per status
