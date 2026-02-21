# Normalization Authority Contract

This document defines authority boundaries and failure rules for the
D&D data normalization pipeline.

## Core Principles

1. Normalization is one-way (legacy → canonical)
2. Schemas define truth
3. Sources are a strict foreign-key domain
4. Helpers enforce rules but never define them
5. All normalization failures are fail-fast

## Canonical Authorities

### Source Registry
- normalizeSources.js is the sole authority for source ID creation
- source IDs are immutable once normalized

### Runtime Source Resolution
- source-id.js is the sole resolver
- Unknown sources must throw immediately

### ID Generation
- id-generation.js generates deterministic IDs only
- No domain may generate IDs independently

### Validation
- enforcement.js provides schema-agnostic validation helpers
- Required vs optional is defined by the caller, not the helper

## Domain Normalizers

Each domain normalizer:
- Owns its schema rules
- Must enforce canonical sources
- Must fail on invalid data
- Must not attempt recovery or guessing

## Prohibited Patterns

- Best-effort normalization
- Silent fallbacks
- Domain logic in helpers
- Source resolution outside source-id.js
- ID generation outside id-generation.js

## Phase Boundary

By the time data reaches loaders and renderers:
- All data is canonical
- All IDs are stable
- All sources are resolved
- No further validation is required
