# 0001: Local-first persistence behind repository interfaces

**Status:** accepted, 2026-12-19

**Context.** This is a single-learner platform with no backend yet. A backend with sync and authentication is likely later.

**Decision.**

- Store learner data in IndexedDB through Dexie.
- Components never touch storage. They call the Zustand `learning-store`, and only the store talks to `Repositories` interfaces.
- Preferences (theme, text size) use `localStorage` via Zustand `persist`, because `index.html` must read the theme synchronously before first paint.

**Consequences.**

- A backend can be introduced by implementing `Repositories`, without touching UI code.
- Data lives in one browser until synced; JSON export and import is the stopgap.
- Writes are optimistic, so a hard reload within milliseconds of a write can lose it.
