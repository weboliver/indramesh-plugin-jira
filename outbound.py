"""The plugin's single outbound-target gate (SESS-07, D-06, 321-05; OPS-05).

Every request the plugin makes with a decrypted PAT crosses the boundary between
a Source/Target row and a Jira host, and that host is attacker-influenced through
the endpoint URL. Core applies the same predicate at save time (321-04), but a
save-time DNS answer can be stale and Core is not the layer that dials the
socket, so the check runs again here, on every request.

:func:`assert_target_allowed` reads the endpoint's **own** row — the current
``sources.source_url`` / ``targets.target_url`` plus that row's ``config`` — and
never the bind snapshot. That is what covers a first bind, where no
``plugin_jira_connections`` row exists yet, and a repeat PUT where only the
strategy changes. A missing endpoint row is a refusal, never a pass.

This module is the plugin's single outbound gate: ``grep -rl
"outbound_transport" plugins/jira/`` prints only this file. The rule itself is
not re-implemented here — ``indramesh.sdk.outbound_transport`` delegates to
Core's ``resolve_vetted_addresses`` with ``fail_closed=True`` and builds the
pinned transport from that same answer set, so an empty answer set, a timeout
and a resolver error are all refusals, the endpoint's ``allow_internal_target``
flag (read with identity by Core) short-circuits it with no lookup, and the
dialled address is exactly the address the guard vetted.

The guard is deliberately NOT inside ``JiraPullClient.__init__``: that would make
every client test resolver-dependent and invite a bypass. Callers guard before
they construct the client, then compose ``transport = _make_transport() or
pinned`` so the test seam wins while production dials the pin.

Only ``indramesh.sdk``, stdlib, third-party and sibling plugin modules are
imported (the plugin AST gate in ``tests/test_plugin_discovery.py``).
"""

import httpx

from indramesh.sdk import (
    OUTBOUND_RESOLVE_TIMEOUT_SECONDS,
    PluginTaskError,
    outbound_transport,
)

from .connections import load_endpoint_target

#: The endpoint kinds this gate accepts; also the ``sources``/``targets`` split.
SOURCE = "source"
TARGET = "target"


async def assert_target_allowed(
    session,
    *,
    kind: str,
    endpoint_id,
    resolver=None,
    timeout: float = OUTBOUND_RESOLVE_TIMEOUT_SECONDS,
) -> httpx.AsyncBaseTransport | None:
    """Vet the endpoint row's current URL and return its pinned transport.

    ``kind`` is ``"source"`` or ``"target"``. The URL and the waiver flag come
    from the endpoint row itself (see ``load_endpoint_target``), so this answers
    on a first bind too.

    The return value is ``None`` for a waived endpoint (``allow_internal_target:
    True``) and for an IP-literal URL — the caller then uses the normal
    transport — and otherwise the ``httpx`` transport that dials exactly the
    answer set this call vetted, with the original hostname kept for the ``Host``
    header and SNI. The caller composes ``_make_transport() or pinned`` so a test
    mock still wins; no address is exposed and no second lookup happens.

    Raises the bounded, Core-authored ``PluginTaskError`` on a refusal — a
    non-global literal, a host answering with any non-global address, an
    unparseable URL, a resolution yielding no answer at all, or a missing
    endpoint row. The message names the reason and never the URL.

    ``resolver``/``timeout`` are test seams forwarded unchanged, exactly like the
    Core seam; production callers pass neither. ``timeout`` defaults to the
    imported bound — never a literal and never ``None``, because
    ``asyncio.wait_for(..., None)`` would remove the bound entirely.
    """
    endpoint = await load_endpoint_target(
        session, kind=kind, endpoint_id=endpoint_id
    )
    if endpoint is None:
        raise PluginTaskError(
            "JIRA source not found" if kind == SOURCE else "JIRA target not found"
        )
    return await outbound_transport(
        endpoint["url"],
        config=endpoint["config"],
        resolver=resolver,
        timeout=timeout,
    )

