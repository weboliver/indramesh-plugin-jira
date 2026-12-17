"""Re-bind a stale Jira connection to its endpoint's current URL (Core 1.0.3).

A connection is ``stale`` once its Source/Target URL changed after the bind, and
every pull, push and connection test refuses it (292 D-04, TRI317-52). Re-binding
is the explicit, audited way out, for example after the Jira server moved to a
new address:

* A connection that already links Core schemas/object types keeps every link,
  but only after the new address proves to serve the SAME Jira instance: each
  linked Jira schema must exist there and contain every linked Jira object type.
  A different instance is refused, so a sync can never write into foreign Jira
  objects (the Phase 172 class).
* A connection without links has nothing to protect and is simply re-stamped.

The caller guards the current URL (SESS-07) before this module dials it, and the
re-stamp only lands if the endpoint URL is still the one that was verified.

Only stdlib, ``sqlalchemy``, ``httpx``, ``fastapi`` and sibling plugin modules are
imported; no ``app.*`` import ever appears here.
"""

import json
import uuid

import httpx
from fastapi import HTTPException
from sqlalchemy import text

from .client import JiraPullApiError, JiraPullAuthError, JiraPullClient
from .connections import SOURCE, get_connection
from .link_guard import normalize_url

# The closed set of re-bind outcomes the editor maps to copy.
REBIND_CATEGORIES = ("ok", "mismatch", "auth", "permission", "network", "error")

_LINKED_INVENTORY_SQL = text(
    """
    SELECT sl.jira_schema_id, otl.jira_type_id
    FROM plugin_jira_schema_links sl
    LEFT JOIN object_types ot ON ot.schema_id = sl.schema_id
    LEFT JOIN plugin_jira_object_type_links otl
           ON otl.object_type_id = ot.id
          AND otl.connection_id = sl.connection_id
    WHERE sl.connection_id = CAST(:connection_id AS uuid)
      AND sl.jira_schema_id IS NOT NULL
    """
)
_SOURCE_LOCK_SQL = text(
    "SELECT source_url, source_url_revision FROM sources "
    "WHERE id = CAST(:id AS uuid) FOR SHARE"
)
_TARGET_LOCK_SQL = text(
    "SELECT target_url FROM targets WHERE id = CAST(:id AS uuid) FOR SHARE"
)
_RESTAMP_SQL = text(
    "UPDATE plugin_jira_connections "
    "SET base_url = :base_url, "
    "    bound_source_url_revision = CAST(:revision AS bigint), "
    "    updated_at = now() "
    "WHERE id = CAST(:id AS uuid)"
)
_AUDIT_SQL = text(
    """
    INSERT INTO plugin_jira_sync_audit_logs
        (id, connection_id, direction, status, entity_type, entity_id, details,
         created_at)
    VALUES (CAST(:id AS uuid), CAST(:connection_id AS uuid), 'rebind', 'success',
            'connection', :entity_id, :details, now())
    """
)


async def load_linked_inventory(session, connection_id) -> dict[str, set[str]]:
    """``{jira_schema_id: {jira_type_id, ...}}`` this connection links."""
    rows = (
        await session.execute(
            _LINKED_INVENTORY_SQL, {"connection_id": str(connection_id)}
        )
    ).all()
    inventory: dict[str, set[str]] = {}
    for jira_schema_id, jira_type_id in rows:
        types = inventory.setdefault(str(jira_schema_id), set())
        if jira_type_id is not None:
            types.add(str(jira_type_id))
    return inventory


async def verify_same_instance(base_url, token, inventory, *, transport=None) -> str:
    """Classify whether ``base_url`` serves the linked Jira schemas and types.

    ``base_url`` must already have passed the outbound guard at the caller.
    Returns one of :data:`REBIND_CATEGORIES`; no Jira body or token leaves here.
    """
    try:
        client = JiraPullClient(base_url=base_url, pat=token, transport=transport)
    except (JiraPullApiError, ValueError):
        return "error"
    try:
        await client.get_myself()
        for jira_schema_id, linked_types in inventory.items():
            try:
                remote_types = await client.get_object_types(jira_schema_id)
            except JiraPullApiError as exc:
                if exc.status_code == 404:
                    return "mismatch"
                raise
            remote_ids = {
                str(item.get("id")) for item in remote_types if isinstance(item, dict)
            }
            if not linked_types <= remote_ids:
                return "mismatch"
    except httpx.TransportError:
        return "network"
    except JiraPullAuthError as exc:
        return "auth" if exc.status_code == 401 else "permission"
    except (JiraPullApiError, ValueError):
        return "error"
    finally:
        await client.aclose()
    return "ok"


async def restamp_connection(
    session, *, kind, endpoint_id, connection, verified_url, actor_id
):
    """Bind ``connection`` to ``verified_url`` if the endpoint still points there.

    The endpoint row is read ``FOR SHARE`` so a concurrent URL change waits for
    this transaction; a URL that moved after verification is refused with 409.
    No commit happens here: the route owns the transaction.
    """
    if kind == SOURCE:
        row = (
            await session.execute(_SOURCE_LOCK_SQL, {"id": str(endpoint_id)})
        ).first()
        current_url = None if row is None else row[0]
        revision = None if row is None else row[1]
    else:
        row = (
            await session.execute(_TARGET_LOCK_SQL, {"id": str(endpoint_id)})
        ).first()
        current_url = None if row is None else row[0]
        revision = None
    if row is None or normalize_url(current_url) != verified_url:
        raise HTTPException(
            409, f"The {kind} URL changed during the re-bind. Try again."
        )
    await session.execute(
        _RESTAMP_SQL,
        {"base_url": verified_url, "revision": revision, "id": connection["id"]},
    )
    await session.execute(
        _AUDIT_SQL,
        {
            "id": str(uuid.uuid4()),
            "connection_id": connection["id"],
            "entity_id": connection["id"],
            "details": json.dumps(
                {
                    "old_base_url": connection["base_url"],
                    "new_base_url": verified_url,
                    "actor_id": None if actor_id is None else str(actor_id),
                }
            ),
        },
    )
    return await get_connection(session, kind=kind, endpoint_id=endpoint_id)
