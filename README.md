# Eizora Flow Studio

A visual workflow automation builder by Eizora Labs.

**We build. We improve. We grow.**

## Current build

The first working editor foundation is in place:

- Dark Eizora workspace with node library, canvas, inspector, and live output panel.
- Five node types: Manual Trigger, Text Input, Transform, Condition, and Output.
- Add, move, connect, edit, and delete nodes.
- Browser-side text workflow execution.
- Transform operations: uppercase, lowercase, trim, and replace.
- Condition rules: contains, equals, and not-empty.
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

## Roadmap

1. Strengthen the graph execution engine, including branching and validation.
2. Improve canvas interactions: reliable drag positioning, edge editing, zoom, and fit-to-view.
3. Add reusable workflow templates and import/export.
4. Add richer data types and utility nodes.
5. Explore optional integrations with other Eizora studios—without making paid services a requirement.

## Status

Early working foundation. Not yet a production automation platform.