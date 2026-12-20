# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - 2026-12-14

### Changed

- On IndraMesh Core 1.0.3 the schema settings show the Jira sync surface as a tab named "Jira Sync", so opening a schema's settings sends no Jira request until the tab is opened. The object type settings keep the inline section.

### Compatibility

- Requires IndraMesh Core 1.0.3 (plugin API 1.0.3).
- Plugin version 1.3.0 declares `api_version` 1.0.3.

## [1.2.0] - 2026-12-04

### Changed

- On IndraMesh Core 1.0.3 and later, the Jira section of an object opens on demand from a "Jira" button under the object name, shown only to users with `sync:read`. Opening an object no longer sends an object-related Jira request.
- The "Pull only" attribute badges show only while the Jira section is open. Core's lock indicator on locked values stays visible either way.
- On Core 1.0.2 the plugin still loads: the section renders inline and the badges stay visible, as in 1.1.0.

### Fixed

- A connection test against an address in an internal network, such as `http://jira:8080` in the same Docker network, now says so and names the "Allow an internal address" setting that permits it. Before, it showed the generic "The connection test failed" message, although the test never reached Jira.
- A saved Source or Target without a service account shows a "Create service account" button in its Jira settings instead of a greyed-out picker. It opens the service-account dialog with this Source or Target preselected, and the new account is selected for the connection test right away. The button needs Core 1.0.3 and the `service-accounts:create` permission; on Core 1.0.2 the picker stays as before.
- The warning that saving a changed address locks Jira synchronisation no longer appears for an edit that keeps the same address, such as an added trailing slash. Core 1.0.3 no longer stores such an edit, so the connection stays usable.
- A Jira connection that is locked because its Source or Target address changed can now be re-bound from the Jira connector settings with "Re-bind connection" (`POST /plugins/jira/connections/{source|target}/{id}/rebind`, needs `sync:trigger` and write access to the record). For example, after the Jira server moved: enter the service account's token for the new address, select the account and re-bind. A connection that already links schemas keeps its links, but only if the new address serves the same linked Jira schemas and object types. Another Jira instance is refused and the connection stays locked. Every re-bind is written to the plugin's sync audit log. Before, the only way out was deleting the Source or Target.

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
