# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-11-16

### Changed

- The pull writes an object's values in one Core unit of work and its references in a second one: one commit per object in the object pass and one per object in the reference pass, instead of one commit per value. The two passes cannot be merged — references resolve only after every page of every selected type has a linked Core object.
- A failing object is skipped as a whole and retried on the next run: one skip row is committed on its own, and nothing from that object is staged in the page transaction.
- An unchanged linked object no longer receives a per-run `UPDATE` audit row or an `Updated` bump; its values and references converge without a write.
- The plugin now requires IndraMesh Core 1.0.2 or later, while `api_version` stays `1.0.0`.

## [1.0.1] - 2026-11-09

### Security

- Every request that carries a stored Jira token checks its target address first, on pull, push, export and the connection test, so a Source or Target URL that resolves to a non-public address is refused. An existing Source or Target at an internal address stops syncing until a superuser sets `allow_internal_target` to `true` in its `config`.

## [1.0.0] - 2026-11-01

The initial public release of the Jira plugin.

### Added

- Jira Assets connections: connect a Jira Assets schema to an IndraMesh Source and keep the type mapping under your control.
- Bidirectional pull, push and export between Core objects and Jira Assets objects, with the sync direction chosen per level.
- Conflict handling, resumable checkpoints and an audit trail, so an interrupted run resumes where it stopped and every change stays traceable.
- Per-object badges and write protection for the objects the connector manages in Jira.

**Compatibility:** plugin version 1.0.0 requires IndraMesh Core 1.0.0.
It declares `api_version` 1.0.0.
