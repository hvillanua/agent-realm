# PRD: Agent Realm - Pixel Art AI Agent Fleet GUI

## Introduction

Agent Realm is a desktop application that provides a game-like visual interface for monitoring and controlling a fleet of AI agents. Instead of watching CLI terminals and log streams, users see an isometric pixel art village (Heroes of Might & Magic style) where each agent appears as a mythical creature performing tasks -- hammering at a forge when writing code, mining when running commands, sitting at a tavern when idle, or waving a flag when blocked. The app connects to Claude Code sessions and the Claude Agent SDK to provide real-time visual feedback on agent activity.

**Stack:** Tauri (Rust backend) + Phaser.js (isometric game engine) + TypeScript

## Goals

- Provide a fun, visual way to monitor multiple AI agents simultaneously
- Replace the need to watch multiple CLI terminals by surfacing agent status through game-like animations
- Allow users to spawn new Claude agents directly from the GUI
- Deliver real-time status updates by parsing Claude's stream-json output
- Keep resource usage low through pixel art (no 3D rendering)

## User Stories

### US-001: Tauri + Phaser.js Project Scaffold
**Description:** As a developer, I want the project scaffolded with Tauri and Phaser.js so that I have a working dev environment to build on.

**Acceptance Criteria:**
- [ ] Tauri app initializes with a Phaser.js game canvas in the webview
- [ ] `npm run dev` launches the app with hot-reload for the frontend
- [ ] Phaser game config has `pixelArt: true` and renders a placeholder scene
- [ ] Rust backend compiles with the agent module structure stubbed out
- [ ] TypeScript compiles cleanly with shared type definitions for agent state
- [ ] Verify in browser using dev-browser skill

### US-002: Isometric Village Map
**Description:** As a user, I want to see an isometric pixel art village so that I have a visual world where my agents live.

**Acceptance Criteria:**
- [ ] Isometric tilemap renders in the Phaser scene (minimum 10x10 tiles)
- [ ] Village has distinct zones: forge, mine/quarry, library, tavern, and camp
- [ ] Each zone has a static building sprite marking it
- [ ] Camera supports drag-to-pan and scroll-to-zoom
- [ ] Depth sorting works correctly (sprites closer to camera render on top)
- [ ] Verify in browser using dev-browser skill

### US-003: Agent Process Spawning (Backend)
**Description:** As a user, I want the backend to spawn Claude agent processes so that agents can be created and monitored programmatically.

**Acceptance Criteria:**
- [ ] `spawn_agent` Tauri command spawns `claude -p --output-format stream-json` as a child process
- [ ] Agent process receives the user-provided task as its prompt
- [ ] Each agent gets a unique ID (UUID) and is tracked in an in-memory store
- [ ] `list_agents` command returns all active agents with their current state
- [ ] `kill_agent` command terminates a running agent process
- [ ] Typecheck/lint passes

### US-004: Stream-JSON Parser & Status Events
**Description:** As a developer, I want the backend to parse Claude's stream-json output and emit status events so the frontend knows what each agent is doing.

**Acceptance Criteria:**
- [ ] Parser reads NDJSON lines from agent stdout
- [ ] `message_start` events transition agent to `Working` status
- [ ] `content_block_start` with `tool_use` updates status to `Working { tool: "ToolName" }`
- [ ] Process exit transitions agent to `Done` or `Error` based on exit code
- [ ] Silence timeout (30s configurable) transitions to `Blocked` status
- [ ] Status changes emit `agent:status` Tauri events to the frontend
- [ ] Typecheck/lint passes

### US-005: Agent Sprites with State Animations
**Description:** As a user, I want each agent to appear as a mythical creature character with animations that reflect what they're doing.

**Acceptance Criteria:**
- [ ] Each spawned agent creates an `AgentSprite` on the isometric map
- [ ] Sprites have named animations: `walk`, `idle`, `work-forge`, `work-mine`, `work-desk`, `celebrate`, `sleep`
- [ ] A floating name label appears above each agent sprite
- [ ] Sprites use pixel art style (no anti-aliasing, crisp scaling)
- [ ] At least 3 different creature types available (assigned per agent)
- [ ] Verify in browser using dev-browser skill

### US-006: Agent Visual System (Status -> Animation Mapping)
**Description:** As a user, I want agents to visually move between village zones and change animations based on their work status.

**Acceptance Criteria:**
- [ ] `Starting` status: agent walks from camp toward assigned work zone
- [ ] `Working { tool: "Bash" }`: agent at forge, plays `work-forge` animation
- [ ] `Working { tool: "Edit"/"Write" }`: agent at library, plays `work-desk` animation
- [ ] `Working { tool: other }`: agent at mine, plays `work-mine` animation
- [ ] `Idle`: agent walks to tavern, plays `idle` animation
- [ ] `Blocked`: agent stays in current zone, red "!" notification flag appears above sprite
- [ ] `Done`: agent returns to camp, plays `celebrate` animation with particle effects
- [ ] `Error`: agent at camp, plays `sleep` animation with skull icon
- [ ] Movement between zones uses smooth tweens along isometric paths
- [ ] Verify in browser using dev-browser skill

### US-007: Spawn Agent Panel (UI)
**Description:** As a user, I want to spawn new agents from a UI panel so I can assign tasks without using the CLI.

**Acceptance Criteria:**
- [ ] HTML overlay panel with a text input for the task description
- [ ] Optional model selector dropdown (sonnet, opus, haiku)
- [ ] "Spawn" button calls the `spawn_agent` Tauri command
- [ ] New agent appears on the village map within 2 seconds of spawning
- [ ] Panel can be toggled open/closed
- [ ] Verify in browser using dev-browser skill

### US-008: Agent Details Sidebar
**Description:** As a user, I want to click on an agent sprite to see details about what it's doing.

**Acceptance Criteria:**
- [ ] Clicking an agent sprite opens an HTML sidebar overlay
- [ ] Sidebar shows: agent name, creature type, current status, assigned task
- [ ] Sidebar shows elapsed time since agent started
- [ ] Sidebar has a "Kill Agent" button that terminates the process
- [ ] Clicking elsewhere or pressing Escape closes the sidebar
- [ ] Verify in browser using dev-browser skill

### US-009: Status Bar
**Description:** As a user, I want a status bar showing a summary of my agent fleet.

**Acceptance Criteria:**
- [ ] Top bar displays total agent count and breakdown by status (working/idle/blocked/done)
- [ ] Updates in real-time as agent statuses change
- [ ] Verify in browser using dev-browser skill

### US-010: Frontend-Backend Event Integration
**Description:** As a developer, I want the frontend to listen to Tauri events and update the game state reactively.

**Acceptance Criteria:**
- [ ] `AgentStore` maintains a `Map<agentId, AgentState>` updated from Tauri events
- [ ] `agent:status` events update agent state and trigger visual system updates
- [ ] `agent:removed` events remove agent sprites from the map
- [ ] On app load, `list_agents` is called to restore state (handles reload while agents run)
- [ ] Typecheck/lint passes

## Functional Requirements

- FR-1: The Tauri Rust backend must spawn Claude CLI processes via `claude -p --output-format stream-json`
- FR-2: Each agent process must be tracked with a unique UUID, name, task, status, and start time
- FR-3: The stream-json NDJSON parser must infer agent status (Starting, Working, Idle, Blocked, Done, Error) from output events
- FR-4: Status transitions must emit typed Tauri IPC events (`agent:status`, `agent:output`, `agent:removed`)
- FR-5: The Phaser.js frontend must render an isometric tilemap village with distinct zones (forge, mine, library, tavern, camp)
- FR-6: Each agent must be represented as an animated pixel art sprite (mythical creature) on the isometric map
- FR-7: The AgentVisualSystem must map agent status to zone position and animation state
- FR-8: Movement between zones must use smooth isometric tweens
- FR-9: HTML overlay panels must provide agent spawning (task input + model selector) and agent details (click-to-inspect)
- FR-10: A status bar must show fleet-wide agent summary in real-time
- FR-11: Camera must support drag-to-pan and scroll-to-zoom for map navigation
- FR-12: The frontend must call `list_agents` on boot to restore state after app reload

## Non-Goals (Out of Scope)

- No 3D rendering or complex physics
- No multiplayer / collaborative viewing
- No agent-to-agent communication visualization
- No task queue or automatic task assignment
- No integration with non-Claude agents (future consideration)
- No persistent agent history / database storage (agents are ephemeral)
- No audio/sound effects in MVP
- No custom sprite/creature creation by users
- No mobile support

## Design Considerations

### Visual Style
- Isometric 2.5D pixel art, inspired by Heroes of Might & Magic / Age of Empires
- Tile size: 64x32 or 128x64 for crisp pixel art
- Sprite size: 32x32 base, rendered at 2x-4x scale
- `pixelArt: true` in Phaser config to disable anti-aliasing
- Mythical creature themes for agents (goblin smith, dwarf miner, elf scribe, phoenix, griffin, etc.)

### UI Architecture
- Game canvas (Phaser) handles the isometric village rendering only
- All text-heavy UI (spawn panel, sidebar, status bar) uses HTML/CSS overlaid on the canvas
- This avoids fighting Phaser's limited text/input handling

### Map Design
- Created in Tiled map editor, exported as JSON
- Small village (10x10 to 15x15 tiles) with clear zone boundaries
- Zones: Forge (Bash/shell work), Library (file editing), Mine (general work), Tavern (idle), Camp (start/end)

## Technical Considerations

### Stack
- **Desktop shell:** Tauri v2 (Rust backend, web frontend)
- **Game engine:** Phaser 3 with native isometric tilemap support
- **Frontend:** TypeScript + Vite
- **Map editor:** Tiled (free, exports JSON compatible with Phaser)

### Agent Integration (MVP)
- Spawn agents via `claude -p --output-format stream-json --dangerously-skip-permissions`
- Parse NDJSON stdout for real-time status inference
- No API key management needed -- uses user's existing Claude Code auth

### Agent Integration (Future)
- Claude Agent SDK (TypeScript/Python) for programmatic control
- Claude Code hooks (PreToolUse, PostToolUse, Stop, SubagentStart/Stop) for richer status events
- WebSocket event bus for remote agent monitoring

### Key Architecture Decisions
- **CLI spawning over SDK for MVP:** Zero setup -- just needs Claude Code installed. Trade-off: coarser status granularity
- **HTML overlays over Phaser UI:** Proper text input, scrolling, accessibility for free
- **Single Phaser scene:** No scene transitions needed -- BootScene for loading, VillageScene for everything
- **DashMap in Rust:** Concurrent hashmap for agent state -- safe for multi-threaded Tokio access
- **Phaser native isometric:** No plugins needed -- Phaser 3.50+ has built-in isometric tilemap support

### Project Structure
```
agent-realm/
  src-tauri/
    src/
      main.rs, lib.rs, commands.rs
      agent/ (manager.rs, process.rs, parser.rs, types.rs)
  src/
    main.ts
    game/ (config.ts, scenes/, entities/, map/, systems/)
    store/ (AgentStore.ts, events.ts)
    ui/ (SpawnPanel.ts, AgentSidebar.ts, StatusBar.ts)
    types/ (agent.ts)
  public/assets/ (sprites, tilesets, effects)
  index.html, package.json, tsconfig.json, vite.config.ts
```

## Success Metrics

- User can spawn a Claude agent from the GUI and see it appear as a character within 2 seconds
- Agent status changes (working/idle/blocked/done) are visually reflected within 1 second
- App runs smoothly with 10+ concurrent agent sprites at 60fps
- Resource usage stays under 200MB RAM and 5% CPU when idle
- User can identify blocked/errored agents at a glance without reading text

## Open Questions

- Should agents persist across app restarts (reconnect to running Claude processes)?
- What specific mythical creature names/types should be available? (User mentioned mythology, Pokemon/Digimon themes)
- Should the village map grow dynamically as more agents are spawned, or stay fixed?
- Should there be ambient animations (NPCs, animals, weather) for atmosphere?
- What happens visually when an agent spawns sub-agents? (Summon animation? Minions?)
