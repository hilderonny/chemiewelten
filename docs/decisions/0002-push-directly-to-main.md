# 0002 – Push directly to `main`

- **Status:** accepted
- **Date:** 2026-12-22

## Context
The template asks the owner for the branching mode. Every push to `main` publishes the app on GitHub Pages.

## Decision
Claude pushes finished work directly to `main` after a green `npm run check`, without a pull request. This overrides a branch name the session environment assigns.

## Rationale
Chosen by the owner; matches how the project was developed up to M8.

## Alternatives
- A branch with a pull request per task: the owner approves every change before it goes live, but has to merge each one.
