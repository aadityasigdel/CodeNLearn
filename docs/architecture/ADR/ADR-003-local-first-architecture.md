# ADR-003: Adopt Frontend-First, Local-First Application Architecture

- **ADR Number:** ADR-003
- **Title:** Local-First, Static Frontend Architecture for Phases 1–6
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
Code N Learn is intended for both personal study and public access without requiring user registration (`PR-01`, `PR-02`), while preserving progress, notes, bookmarks, and coding attempts locally (`PR-08`, `PR-09`).

## Problem
How should the application deliver educational content, quizzes, coding practice, and study tracking without a backend server?

## Decision Drivers
- Zero-friction public onboarding (no login wall).
- Zero server hosting/maintenance cost across Phases 1–6.
- Full user ownership of study data via export/import.

## Considered Options
1. **Frontend-First, Local-First SPA (Accepted):** Bundle structured static content in the Vite build and store user study state in browser storage with JSON backup/restore.
2. **Backend-as-a-Service (Firebase/Supabase) in R1:** Introduce external managed auth/DB immediately.

## Trade-Offs & Consequences
- **Advantages:** Simple static deployment, instant offline-capable study after initial load, and clear separation from future Phase 7 multi-user features.
- **Disadvantages:** Progress does not automatically sync across devices until Phase 7; clearing browser data deletes local state unless exported.
- **Mitigation:** Implement visible, reliable export/import backup in **My Study Space** (`PR-09`).

## Security Implications
Browser storage has no cross-device authentication boundary and is readable by same-origin scripts; never store sensitive credentials locally ([SECURITY.md](../../../SECURITY.md)).

## References
- [OWASP HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) (checked `2026-12-01`)
- [docs/architecture/SYSTEM_OVERVIEW.md](../SYSTEM_OVERVIEW.md)
