# Eizora Flow Studio

A visual workflow automation builder by Eizora Labs.

**We build. We improve. We grow.**

## Current build

The first working editor foundation is in place:

- Dark Eizora workspace with node library, canvas, inspector, and live output panel.
- Five node types: Manual Trigger, Text Input, Transform, Condition, and Output.
- Add, move, connect, edit, and delete nodes.
- Browser-side text workflow execution with graph validation before a run.
- Transform operations: uppercase, lowercase, trim, reverse, replace, append, and prepend.
- Condition rules: contains, equals, and not-empty (a failed condition stops the linear workflow).
- Local autosave and recent run history.
- Export workflow structure as JSON.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

## Product principles

- Build real, executable workflows—not a static canvas mockup.
- Free-first architecture with no mandatory paid APIs.
- Local-first workflow persistence for the initial release.
- Clear execution states, run history, and actionable errors.
- Extensible node system for future integrations with other Eizora studios.

## Current execution model

The first execution engine intentionally supports a validated, single-path workflow: one trigger, one incoming connection per step, one outgoing connection per step, and one final output. Before execution it checks for disconnected nodes, cycles, invalid trigger wiring, missing next steps, and unsupported branching. This keeps early runs predictable while the branching engine is developed.

## Roadmap

1. Add true condition branches with separate true/false output paths.
2. Improve canvas interactions: reliable drag positioning, edge editing, zoom, and fit-to-view.
3. Add reusable workflow templates and import/export.
4. Add richer data types and utility nodes.
5. Explore optional integrations with other Eizora studios—without making paid services a requirement.

## Status

Early working foundation. Not yet a production automation platform.