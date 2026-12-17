import { useEffect as e, useMemo as t, useRef as n, useState as r } from "react";
import { useMutation as i, useQuery as a, useQueryClient as o } from "@tanstack/react-query";
import * as s from "@indramesh/plugin-api";
import { Button as c, CheckboxField as l, EmptyState as u, FormField as d, LucideIcon as f, PageHeader as p, SelectInput as m, Table as h, TableSkeleton as g, api as _, confirmDialog as v, extractErrorMessage as y, interpolateDefault as b, pluginText as x, serializeRepeatedParams as S, showToast as C, useCan as w, useFormatDate as T, useObjectTypeAttributes as E, usePluginTranslation as D, useSchema as O, useSchemas as k, useServiceAccounts as A, useSources as j, useTargets as M } from "@indramesh/plugin-api";
import { Fragment as N, jsx as P, jsxs as F } from "react/jsx-runtime";
import { Link as I, useSearchParams as L } from "react-router-dom";
// ../plugins/jira/frontend/task-form-logic.js
function R({ sourceId: e = "", serviceAccountId: t = "", jiraSchemaId: n = "", targetSchemaId: r = "", includeCommentsFiles: i = !1, connectionReady: a = !1 } = {}) {
	return {
		scope: {
			source_id: e,
			service_account_id: t
		},
		plugin_parameters: {
			...n ? { jira_schema_id: n } : {},
			...n && r ? { target_schema_id: r } : {},
			include_comments_files: !!i
		},
		valid: !!(e && t && a)
	};
}
function z({ schemaId: e = "", targetId: t = "", serviceAccountId: n = "" } = {}) {
	return {
		scope: {
			schema_id: e,
			target_id: t,
			service_account_id: n
		},
		plugin_parameters: {},
		valid: !!(e && t && n)
	};
}
function B({ schemaId: e = "", targetId: t = "", serviceAccountId: n = "", jiraSchemaId: r = "", destinationEmpty: i = !1 } = {}) {
	return {
		scope: {
			schema_id: e,
			target_id: t,
			service_account_id: n
		},
		plugin_parameters: r ? { jira_schema_id: r } : {},
		valid: !!(e && t && n && r) && i === !0
	};
}
function V(e) {
	return (e || []).filter((e) => e && e.type === "jira");
}
function H(e, t = "") {
	return (e || []).filter((e) => !(!e || e.connector_type !== "jira" || e.is_active === !1 || e.schema_id && t && String(e.schema_id) !== String(t)));
}
function U(e, t = Date.now()) {
	return (e || []).filter((e) => {
		if (!e || e.is_active === !1) return !1;
		if (e.expires_at) {
			let n = Date.parse(e.expires_at);
			if (!Number.isNaN(n) && n <= t) return !1;
		}
		return !0;
	});
}
function W({ targetId: e = "", jiraSchemaId: t = "", serviceAccountId: n = "" } = {}) {
	return !e || !t || !n ? "" : `${e}:${t}:${n}`;
}
function ee({ currentKey: e = "", requestKey: t = "", loading: n = !1, data: r = null, error: i = null } = {}) {
	if (!e) return {
		status: "idle",
		count: null,
		empty: !1
	};
	if (i && t === e) return {
		status: "failed",
		count: null,
		empty: !1
	};
	if (n || !r || t !== e) return {
		status: "loading",
		count: null,
		empty: !1
	};
	let a = typeof r.object_type_count == "number" ? r.object_type_count : null;
	return r.empty === !0 ? {
		status: "empty",
		count: a,
		empty: !0
	} : {
		status: "not_empty",
		count: a,
		empty: !1
	};
}
// ../plugins/jira/frontend/connection-logic.js
var G = ["prefer_local", "prefer_remote"], K = [
	"ok",
	"auth",
	"network",
	"permission",
	"not_found",
	"error"
];
function te(e) {
	return G.includes(e) ? e : null;
}
function q(e) {
	return G.includes(e) ? e : "";
}
function ne({ loaded: e = !1, fetchFailed: t = !1, connection: n = null, strategy: r = null, serviceAccountId: i = void 0, urlChanged: a = !1 } = {}) {
	if (!e || t) return { action: "skip" };
	let o = { default_conflict_strategy: r }, s = i === void 0 ? void 0 : i || null;
	if (s !== void 0 && (o.default_service_account_id = s), n === null) return {
		action: "write",
		body: o
	};
	if (n.binding === "stale" || a) return { action: "skip" };
	let c = (n.default_conflict_strategy ?? null) !== r, l = s !== void 0 && (n.default_service_account_id ?? null) !== s;
	return !c && !l ? { action: "skip" } : {
		action: "write",
		body: o
	};
}
function re(e, t = []) {
	return e && t.some((t) => t.id === e) ? e : t.length === 1 ? t[0].id : "";
}
function J(e) {
	let t = String(e ?? "").trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return `${e.protocol}//${e.host}${e.pathname.replace(/\/+$/, "")}${e.search}`;
	} catch {
		return t;
	}
}
function ie({ draftUrl: e = "", savedUrl: t = "" } = {}) {
	return J(e) !== J(t);
}
var ae = "internal_address", oe = "outbound URL refused: the URL targets a non-public address";
function se(e) {
	let t = e?.response?.status, n = e?.response?.data?.detail;
	return t === 422 && n === oe ? ae : "error";
}
var ce = [
	"ok",
	"mismatch",
	"auth",
	"permission",
	"network",
	"error"
];
function le(e) {
	return ce.includes(e) ? `connector.rebind_${e}` : "connector.rebind_error";
}
function ue(e) {
	let t = e?.response?.status;
	return se(e) === "internal_address" ? ae : t === 422 ? "needs_account" : t === 404 ? "account_unavailable" : "error";
}
function de(e) {
	return e === "internal_address" ? "connector.result_internal_address" : K.includes(e) ? `connector.result_${e}` : "connector.result_error";
}
function fe({ recordId: e = null, serviceAccountId: t = "", testing: n = !1 } = {}) {
	return !!e && !!t && !n;
}
// ../plugins/jira/frontend/TaskForms.jsx
function pe(e, n) {
	let { data: r, isLoading: i } = A(e || null, 0, 200, n || null, { enabled: !!e || !!n });
	return {
		accounts: t(() => U(r || [], Date.now()), [r]),
		isLoading: i
	};
}
function me(t, n, i, a, o) {
	let [s, c] = r(null);
	e(() => {
		if (!t || s === t || a) return;
		let e = re(n?.connection?.default_service_account_id, i);
		e && (o(e), c(t));
	}, [
		t,
		n,
		i,
		a,
		s,
		o
	]);
}
function Y(e) {
	return Array.isArray(e) ? e : e?.items || [];
}
function he({ t: e }) {
	return /* @__PURE__ */ F("p", {
		className: "text-xs text-muted-foreground",
		"data-testid": "plugin-jira-no-sources",
		children: [
			e("task.no_sources", "There are no Jira sources yet. Add one under Sources."),
			" ",
			/* @__PURE__ */ P("a", {
				href: "/configuration/sources",
				className: "text-primary hover:underline underline-offset-4",
				children: e("task.action_open_sources", "Open Sources")
			})
		]
	});
}
function X({ t: e }) {
	return /* @__PURE__ */ F("p", {
		className: "text-xs text-muted-foreground",
		"data-testid": "plugin-jira-no-targets",
		children: [
			e("task.no_targets", "There are no Jira targets yet. Add one under Targets."),
			" ",
			/* @__PURE__ */ P("a", {
				href: "/configuration/targets",
				className: "text-primary hover:underline underline-offset-4",
				children: e("task.action_open_targets", "Open Targets")
			})
		]
	});
}
function Z({ t: e, kind: t }) {
	return /* @__PURE__ */ F("p", {
		className: "text-xs text-muted-foreground",
		"data-testid": "plugin-jira-no-service-accounts",
		children: [
			b(e("task.no_service_accounts", "This {{kind}} has no eligible service account yet. Add one under Service accounts."), { kind: t }),
			" ",
			/* @__PURE__ */ P("a", {
				href: "/configuration/service-accounts",
				className: "text-primary hover:underline underline-offset-4",
				children: e("task.action_open_service_accounts", "Open service accounts")
			})
		]
	});
}
function ge({ onChange: n, disabled: i }) {
	let { t: o } = D("jira"), [s, c] = r(""), [u, f] = r(""), [p, h] = r(""), [g, v] = r(""), [y, x] = r(!1);
	e(() => {
		n(R({}));
	}, []);
	let { data: S = [] } = j(0, 200), C = t(() => V(S), [S]), { accounts: w, isLoading: T } = pe(s, null), { data: E, isError: O, error: k } = a({
		queryKey: [
			"plugin-jira",
			"source-connection-envelope",
			s
		],
		queryFn: () => _.get(`plugins/jira/connections/source/${s}`).then((e) => e.data),
		enabled: !!s,
		retry: !1
	}), A = !!E?.connection && !O;
	me(s, E, w, u, f), e(() => {
		n(R({
			sourceId: s,
			serviceAccountId: u,
			jiraSchemaId: p,
			targetSchemaId: g,
			includeCommentsFiles: y,
			connectionReady: A
		}));
	}, [
		s,
		u,
		p,
		g,
		y,
		A
	]);
	let { data: M, isLoading: N, isError: I, error: L } = a({
		queryKey: [
			"plugin-jira",
			"source-schemas",
			s,
			u
		],
		queryFn: () => _.get(`plugins/jira/schemas/source/${s}`, { params: { service_account_id: u } }).then((e) => e.data),
		enabled: !!s && !!u && A
	}), z = (M?.schemas || []).map((e) => ({
		value: e.jira_schema_id,
		label: e.key ? `${e.name} (${e.key})` : e.name
	})), B = (M?.schemas || []).find((e) => String(e.jira_schema_id) === p), H = (M?.schemas || []).filter((e) => e.core_schema_id).map((e) => e.core_schema_name), U = !!B && !B.core_schema_id, { data: W, isSuccess: ee } = a({
		queryKey: [
			"plugin-jira",
			"adoptable-schemas",
			s
		],
		queryFn: () => _.get(`plugins/jira/schemas/source/${s}/adoptable`).then((e) => e.data),
		enabled: !!s && U
	}), G = (W?.schemas || []).map((e) => ({
		value: e.id,
		label: e.keygen ? `${e.name} (${e.keygen})` : e.name
	}));
	return /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": "plugin-jira-task-form-pull",
		children: [
			/* @__PURE__ */ F("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [C.length === 0 ? /* @__PURE__ */ P(he, { t: o }) : /* @__PURE__ */ P(d, {
					id: "plugin-jira-pull-source",
					label: o("task.source", "Source"),
					required: !0,
					children: /* @__PURE__ */ P(m, {
						id: "plugin-jira-pull-source",
						"data-testid": "plugin-jira-pull-source",
						value: s,
						placeholder: o("task.source_placeholder", "Select a Jira source…"),
						options: C.map((e) => ({
							value: e.id,
							label: e.name
						})),
						disabled: i,
						onChange: (e) => {
							c(e.target.value), f(""), h(""), v("");
						}
					})
				}), s && w.length === 0 && !T ? /* @__PURE__ */ P(Z, {
					t: o,
					kind: "source"
				}) : /* @__PURE__ */ P(d, {
					id: "plugin-jira-pull-account",
					label: o("task.service_account", "Service account"),
					required: !0,
					children: /* @__PURE__ */ P(m, {
						id: "plugin-jira-pull-account",
						"data-testid": "plugin-jira-pull-account",
						value: u,
						placeholder: o("task.service_account_placeholder", "Select a service account…"),
						options: w.map((e) => ({
							value: e.id,
							label: e.name
						})),
						disabled: i || !s || !A,
						onChange: (e) => {
							f(e.target.value), h("");
						}
					})
				})]
			}),
			s && O && /* @__PURE__ */ P("p", {
				role: "alert",
				className: "text-xs text-destructive",
				"data-testid": "plugin-jira-pull-connection-error",
				children: k?.response?.status === 404 ? o("task.connection_missing", "This Source has no Jira plugin connection. Configure it under Sources before starting a pull.") : o("task.connection_check_failed", "The Jira plugin connection could not be verified. Pull stays blocked until the connection can be checked.")
			}),
			/* @__PURE__ */ F("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ P(d, {
					id: "plugin-jira-pull-schema",
					label: o("task.jira_schema", "Jira schema"),
					help: o("task.jira_schema_help", "Pick one schema to pull only that schema."),
					children: /* @__PURE__ */ P(m, {
						id: "plugin-jira-pull-schema",
						"data-testid": "plugin-jira-pull-schema",
						value: p,
						placeholder: o("task.jira_schema_all", "All linked Jira schemas in this Source"),
						options: z,
						disabled: i || !u || !A,
						onChange: (e) => {
							h(e.target.value), v("");
						}
					})
				}), U && /* @__PURE__ */ P(d, {
					id: "plugin-jira-pull-target-schema",
					label: o("task.target_schema", "Core schema"),
					help: o("task.target_schema_help", "Pull into an existing empty schema of this Source to keep its name and key prefix, or create a new schema named after the Jira schema."),
					children: /* @__PURE__ */ P(m, {
						id: "plugin-jira-pull-target-schema",
						"data-testid": "plugin-jira-pull-target-schema",
						value: g,
						placeholder: o("task.target_schema_new", "Create a new schema"),
						options: G,
						disabled: i,
						onChange: (e) => v(e.target.value)
					})
				})]
			}),
			U && ee && G.length === 0 && /* @__PURE__ */ P("p", {
				className: "text-xs text-muted-foreground",
				"data-testid": "plugin-jira-pull-no-adoptable",
				children: o("task.target_schema_none", "This Source has no empty schema to pull into. To choose the name and key prefix yourself, create an empty schema for this Source first.")
			}),
			M && !N && !I && /* @__PURE__ */ P("p", {
				role: "status",
				className: "text-sm font-medium text-foreground",
				"data-testid": "plugin-jira-pull-core-target",
				children: B ? B.core_schema_id ? b(o("task.core_target_linked", "Core target — linked: {{schema}}"), { schema: B.core_schema_name }) : g ? b(o("task.core_target_adopt", "Core target — the existing schema {{schema}} will be linked."), { schema: G.find((e) => e.value === g)?.label || "" }) : o("task.core_target_new", "Core target — a new schema will be created.") : H.length > 0 ? b(o("task.core_targets_all", "Core targets — linked: {{schemas}}"), { schemas: H.join(", ") }) : o("task.core_target_none", "No linked Core schema. Select a Jira schema to create a new Core schema.")
			}),
			u && N && /* @__PURE__ */ P("p", {
				className: "text-xs text-muted-foreground",
				"data-testid": "plugin-jira-schema-loading",
				children: o("task.jira_schema_loading", "Loading Jira schemas…")
			}),
			u && I && /* @__PURE__ */ P("p", {
				className: "text-xs text-destructive",
				"data-testid": "plugin-jira-schema-error",
				children: b(o("task.jira_schema_load_failed", "Couldn't load the Jira schemas: {{message}}. The pull can still run for all schemas."), { message: L?.message || "" })
			}),
			/* @__PURE__ */ P(l, {
				id: "plugin-jira-pull-comments",
				"data-testid": "plugin-jira-pull-comments",
				label: o("task.include_comments", "Include comments and attachments"),
				help: o("task.include_comments_help", "Also imports Jira comments and attachments. The pull takes longer because each object needs extra Jira requests."),
				checked: y,
				disabled: i,
				onChange: (e) => x(e.target.checked)
			})
		]
	});
}
function _e({ onChange: n, disabled: i }) {
	let { t: o } = D("jira"), [s, c] = r(""), [l, u] = r(""), [f, p] = r("");
	e(() => {
		n(z({}));
	}, []), e(() => {
		n(z({
			schemaId: s,
			targetId: l,
			serviceAccountId: f
		}));
	}, [
		s,
		l,
		f
	]);
	let { data: h = [] } = k(null, 0, 200, { enabled: !0 }), g = Y(h), { data: v } = M(0, 200), y = t(() => H(Y(v), s), [v, s]), { accounts: b, isLoading: x } = pe(null, l), { data: S } = a({
		queryKey: [
			"plugin-jira",
			"target-connection",
			l
		],
		queryFn: () => _.get(`plugins/jira/connections/target/${l}`).then((e) => e.data),
		enabled: !!l,
		retry: !1
	});
	return me(l, S, b, f, p), /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": "plugin-jira-task-form-push",
		children: [
			/* @__PURE__ */ P(d, {
				id: "plugin-jira-push-schema",
				label: o("task.schema", "Schema"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-push-schema",
					"data-testid": "plugin-jira-push-schema",
					value: s,
					placeholder: o("task.schema_placeholder", "Select a schema…"),
					options: g.map((e) => ({
						value: e.id,
						label: e.name
					})),
					disabled: i,
					onChange: (e) => {
						c(e.target.value), u(""), p("");
					}
				})
			}),
			y.length === 0 ? /* @__PURE__ */ P(X, { t: o }) : /* @__PURE__ */ P(d, {
				id: "plugin-jira-push-target",
				label: o("task.target", "Target"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-push-target",
					"data-testid": "plugin-jira-push-target",
					value: l,
					placeholder: o("task.target_placeholder", "Select a Target…"),
					options: y.map((e) => ({
						value: e.id,
						label: e.name
					})),
					disabled: i,
					onChange: (e) => {
						u(e.target.value), p("");
					}
				})
			}),
			l && b.length === 0 && !x ? /* @__PURE__ */ P(Z, {
				t: o,
				kind: "target"
			}) : /* @__PURE__ */ P(d, {
				id: "plugin-jira-push-account",
				label: o("task.service_account", "Service account"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-push-account",
					"data-testid": "plugin-jira-push-account",
					value: f,
					placeholder: o("task.service_account_placeholder", "Select a service account…"),
					options: b.map((e) => ({
						value: e.id,
						label: e.name
					})),
					disabled: i || !l,
					onChange: (e) => p(e.target.value)
				})
			})
		]
	});
}
function ve(e, t) {
	switch (t.status) {
		case "loading": return e("task.precheck_checking", "Checking whether the destination is empty…");
		case "empty": return e("task.precheck_empty", "The destination is empty. Ready to export.");
		case "not_empty": return b(e(t.count === 1 ? "task.precheck_not_empty_one" : "task.precheck_not_empty_other", t.count === 1 ? "The destination already has {{count}} object type. Export needs an empty Jira schema, so pick an empty one or push instead." : "The destination already has {{count}} object types. Export needs an empty Jira schema, so pick an empty one or push instead."), { count: t.count ?? 0 });
		default: return null;
	}
}
function ye({ onChange: n, disabled: i }) {
	let { t: o } = D("jira"), [s, l] = r(""), [u, p] = r(""), [h, g] = r(""), [v, y] = r(""), [x, S] = r(0), { data: C = [] } = k(null, 0, 200, { enabled: !0 }), w = Y(C), { data: T } = M(0, 200), E = t(() => H(Y(T), s), [T, s]), { accounts: O, isLoading: A } = pe(null, u), { data: j, isLoading: N, isError: I, error: L } = a({
		queryKey: [
			"plugin-jira",
			"target-schemas",
			u,
			h
		],
		queryFn: () => _.get(`plugins/jira/schemas/target/${u}`, { params: { service_account_id: h } }).then((e) => e.data),
		enabled: !!u && !!h
	}), R = j?.schemas || [], z = W({
		targetId: u,
		jiraSchemaId: v,
		serviceAccountId: h
	}), { data: V, isLoading: U, isError: G, error: K, refetch: te } = a({
		queryKey: [
			"plugin-jira",
			"destination-count",
			u,
			v,
			h,
			x
		],
		queryFn: ({ queryKey: [, , e, t, n] }) => {
			let r = W({
				targetId: e,
				jiraSchemaId: t,
				serviceAccountId: n
			});
			return _.get(`plugins/jira/schemas/target/${e}/${t}/object-type-count`, { params: { service_account_id: n } }).then((e) => ({
				requestKey: r,
				data: e.data
			}), (e) => {
				throw Object.assign(e || /* @__PURE__ */ Error("preflight failed"), { preflightRequestKey: r });
			});
		},
		enabled: !!z
	}), q = ee({
		currentKey: z,
		requestKey: (G ? K?.preflightRequestKey : V?.requestKey) || "",
		loading: U,
		data: V?.data ?? null,
		error: G ? K || /* @__PURE__ */ Error("preflight failed") : null
	});
	e(() => {
		n(B({
			schemaId: s,
			targetId: u,
			serviceAccountId: h,
			jiraSchemaId: v,
			destinationEmpty: q.empty
		}));
	}, [
		s,
		u,
		h,
		v,
		q.empty
	]);
	let ne = ve(o, q);
	return /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": "plugin-jira-task-form-export",
		children: [
			/* @__PURE__ */ P(d, {
				id: "plugin-jira-export-schema",
				label: o("task.schema", "Schema"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-export-schema",
					"data-testid": "plugin-jira-export-schema",
					value: s,
					placeholder: o("task.schema_placeholder", "Select a schema…"),
					options: w.map((e) => ({
						value: e.id,
						label: e.name
					})),
					disabled: i,
					onChange: (e) => {
						l(e.target.value), p(""), g(""), y("");
					}
				})
			}),
			E.length === 0 ? /* @__PURE__ */ P(X, { t: o }) : /* @__PURE__ */ P(d, {
				id: "plugin-jira-export-target",
				label: o("task.target", "Target"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-export-target",
					"data-testid": "plugin-jira-export-target",
					value: u,
					placeholder: o("task.target_placeholder", "Select a Target…"),
					options: E.map((e) => ({
						value: e.id,
						label: e.name
					})),
					disabled: i,
					onChange: (e) => {
						p(e.target.value), g(""), y("");
					}
				})
			}),
			u && O.length === 0 && !A ? /* @__PURE__ */ P(Z, {
				t: o,
				kind: "target"
			}) : /* @__PURE__ */ P(d, {
				id: "plugin-jira-export-account",
				label: o("task.service_account", "Service account"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-export-account",
					"data-testid": "plugin-jira-export-account",
					value: h,
					placeholder: o("task.service_account_placeholder", "Select a service account…"),
					options: O.map((e) => ({
						value: e.id,
						label: e.name
					})),
					disabled: i || !u,
					onChange: (e) => {
						g(e.target.value), y("");
					}
				})
			}),
			/* @__PURE__ */ P(d, {
				id: "plugin-jira-export-destination",
				label: o("task.destination", "Destination Jira schema"),
				required: !0,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-export-destination",
					"data-testid": "plugin-jira-export-destination",
					value: v,
					placeholder: o("task.destination_placeholder", "Select a destination…"),
					options: R.map((e) => ({
						value: e.jira_schema_id,
						label: e.key ? `${e.name} (${e.key})` : e.name
					})),
					disabled: i || !h,
					onChange: (e) => y(e.target.value)
				})
			}),
			h && N && /* @__PURE__ */ P("p", {
				className: "text-xs text-muted-foreground",
				"data-testid": "plugin-jira-destination-loading",
				children: o("task.jira_schema_loading", "Loading Jira schemas…")
			}),
			h && I && /* @__PURE__ */ P("p", {
				className: "text-xs text-destructive",
				"data-testid": "plugin-jira-destination-error",
				children: b(o("task.destination_load_failed", "Couldn't load the Jira schemas for this Target: {{message}}. Check the service account, then choose the Target again."), { message: L?.message || "" })
			}),
			q.status !== "idle" && /* @__PURE__ */ F("div", {
				className: "flex items-center gap-2 text-xs",
				"data-testid": "plugin-jira-export-precheck",
				children: [
					q.status === "empty" ? /* @__PURE__ */ P(f, {
						name: "circle-check",
						size: 12,
						className: "text-green-700 dark:text-green-400",
						"aria-hidden": "true"
					}) : q.status === "loading" ? /* @__PURE__ */ P(f, {
						name: "loader-circle",
						size: 12,
						className: "text-muted-foreground motion-reduce:animate-none",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ P(f, {
						name: "circle-x",
						size: 12,
						className: "text-destructive",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ P("span", {
						role: "status",
						"aria-live": "polite",
						className: q.status === "empty" ? "text-green-700 dark:text-green-400" : q.status === "loading" ? "text-muted-foreground" : "text-destructive",
						children: q.status === "failed" ? b(o("task.precheck_failed", "Couldn't check the destination: {{message}}. Export stays blocked until the check succeeds."), { message: K?.message || "" }) : ne
					}),
					q.status === "failed" && /* @__PURE__ */ P(c, {
						type: "button",
						variant: "ghost",
						size: "sm",
						"data-testid": "plugin-jira-export-recheck",
						onClick: () => {
							S((e) => e + 1), te();
						},
						children: o("task.precheck_retry", "Check again")
					})
				]
			})
		]
	});
}
// ../plugins/jira/frontend/JiraConnectionEditor.jsx
var be = {
	source: "source",
	target: "target"
}, xe = {
	source: "source_url",
	target: "target_url"
}, Se = {
	ok: "Connected. Jira accepted the service account.",
	auth: "Jira rejected the service account's credentials. Update its token under Service accounts, then test again.",
	permission: "Jira accepted the sign-in but the account can't read Assets schemas. Grant it Assets access in Jira, then test again.",
	network: "Jira didn't respond at {{url}}. Check the address and that Jira is reachable from IndraMesh.",
	not_found: "Jira has no schema with this ID. Check the schema, then test again.",
	error: "The connection test failed. Check the address and service account, then test again.",
	internal_address: "This address is in an internal network, so IndraMesh does not send the token there. A superuser can allow it with \"Allow an internal address\" in this form, then test again."
}, Ce = {
	ok: "Connection re-bound to the current address. Jira synchronisation works again.",
	mismatch: "Not re-bound: this address does not serve the linked Jira schemas and object types, so it is a different Jira instance. The links were left as they are.",
	auth: "Not re-bound: Jira rejected the service account's credentials at the new address. Enter its token for this address under Service accounts, then try again.",
	permission: "Not re-bound: the service account can't read the linked Assets schemas at the new address. Grant it Assets access in Jira, then try again.",
	network: "Not re-bound: Jira didn't respond at the new address. Check the address and that Jira is reachable from IndraMesh.",
	needs_account: "Select a service account first: it checks that the new address serves the same Jira schemas.",
	account_unavailable: "The selected service account has no token for this address. Enter it under Service accounts, then try again.",
	internal_address: Se.internal_address,
	error: "The connection could not be re-bound. Try again."
}, we = {
	needs_account: "connector.rebind_needs_account",
	account_unavailable: "connector.rebind_account_unavailable",
	internal_address: "connector.result_internal_address"
};
function Q(e, t, n) {
	let r = x("jira", e, { defaultValue: t });
	return n ? b(r, n) : r;
}
async function Te({ role: e, record: t, previousRecord: n, draft: r } = {}) {
	let i = be[e], a = t?.id;
	if (!i || !a) return;
	let o = xe[i], s = n ? ie({
		draftUrl: t?.[o],
		savedUrl: n?.[o]
	}) : !1, c = ne({
		loaded: r?.loaded === !0,
		fetchFailed: r?.fetchFailed === !0,
		connection: r?.connection ?? null,
		strategy: r?.strategy ?? null,
		serviceAccountId: r?.serviceAccountId,
		urlChanged: s
	});
	if (c.action === "write") try {
		await _.put(`plugins/jira/connections/${i}/${a}`, c.body);
	} catch (e) {
		let t = e?.response?.status;
		throw Error(t === 422 ? Q("connector.bind_invalid_url", "The {{kind}} needs a valid http(s) address before the Jira connection can be saved.", { kind: i }) : t === 404 ? Q("connector.bind_not_jira", "This {{kind}} is no longer a Jira {{kind}}, so no Jira connection can be saved.", { kind: i }) : Q("connector.bind_failed", "The Jira connection could not be saved. Check the address and try again."));
	}
}
function Ee({ role: i, record: l, draft: u = {}, onDraftChange: p, draftFields: h = {} }) {
	let { t: g } = D("jira"), y = be[i] || "source", x = l?.id || null, S = n(u);
	S.current = u;
	let { data: C, isLoading: T, isError: E } = a({
		queryKey: [
			"plugin-jira",
			"connection",
			y,
			x
		],
		queryFn: async () => {
			try {
				return (await _.get(`plugins/jira/connections/${y}/${x}`)).data?.connection ?? null;
			} catch (e) {
				if (e?.response?.status === 404) return null;
				throw e;
			}
		},
		enabled: !!x,
		retry: !1
	});
	e(() => {
		let e = S.current || {};
		x ? T || p(E ? {
			...e,
			connection: null,
			loaded: !1,
			fetchFailed: !0
		} : {
			...e,
			strategy: C ? C.default_conflict_strategy ?? null : e.strategy ?? null,
			connection: C ?? null,
			loaded: !0,
			fetchFailed: !1
		}) : p({
			...e,
			connection: null,
			loaded: !0,
			fetchFailed: !1
		});
	}, [
		x,
		T,
		E,
		C
	]);
	let O = u.connection ?? null, k = u.loaded === !0, j = u.fetchFailed === !0, M = O?.binding === "stale", N = q(u.strategy ?? null), I = l?.[xe[y]] ?? "", L = !!x && ie({
		draftUrl: h.url,
		savedUrl: I
	}), R = !k || j || M, z = y === "source" ? g("connector.role_help_source", "Used when pulling from Jira.") : g("connector.role_help_target", "Used when pushing to Jira."), [B, V] = r(""), [H, W] = r(!1), [ee, G] = r(null), { data: K, isLoading: ne } = A(y === "source" ? x : null, 0, 50, y === "target" ? x : null, { enabled: !!x }), J = t(() => U(K || [], Date.now()), [K]), [ae, oe] = r(!1);
	e(() => {
		if (ae) return;
		let e = re(C?.default_service_account_id, J);
		e && V(e);
	}, [
		C,
		J,
		ae
	]);
	let ce = o(), pe = w("sync", "trigger"), [me, Y] = r(!1), [he, X] = r(null);
	e(() => {
		X(null);
	}, [x]);
	let Z = s.ServiceAccountModal ?? null, ge = w("service-accounts", "create"), [_e, ve] = r(!1), ye = (e) => {
		V(e), oe(!0), p({
			...S.current || {},
			serviceAccountId: e
		});
	};
	e(() => {
		G(null);
	}, [B, x]);
	let Q = !!x, Te = Q && !ne && J.length === 0, Ee = !fe({
		recordId: x,
		serviceAccountId: B,
		testing: H
	}), De = (e) => g(we[e] ?? le(e), Ce[e] || Ce.error), Oe = async () => {
		if (x && !me && await v({
			message: b(g("connector.rebind_confirm", "Re-bind this Jira connection to {{url}}? If it already links schemas, IndraMesh first checks with the selected service account that this address serves the same Jira schemas and object types. The re-bind is logged."), { url: I || "—" }),
			confirmLabel: g("connector.rebind_button", "Re-bind connection")
		})) {
			Y(!0), X(null);
			try {
				let e = await _.post(`plugins/jira/connections/${y}/${x}/rebind`, { service_account_id: B || null });
				X(e.data?.rebound ? "ok" : e.data?.category ?? "error"), e.data?.rebound && await ce.invalidateQueries({ queryKey: [
					"plugin-jira",
					"connection",
					y,
					x
				] });
			} catch (e) {
				X(ue(e));
			} finally {
				Y(!1);
			}
		}
	}, ke = async () => {
		if (fe({
			recordId: x,
			serviceAccountId: B,
			testing: H
		})) {
			W(!0), G(null);
			try {
				let e = await _.post(`plugins/jira/connections/${y}/${x}/test`, { service_account_id: B });
				G({ category: e.data?.category ?? "error" });
			} catch (e) {
				G({ category: se(e) });
			} finally {
				W(!1);
			}
		}
	}, Ae = /* @__PURE__ */ P("a", {
		href: "/configuration/service-accounts",
		className: "text-primary hover:underline underline-offset-4",
		children: g("connector.manage_link", "Manage service accounts")
	}), je = ee?.category ?? "error", Me = je === "ok", Ne = g(de(je), Se[je] || Se.error, { url: I || "—" });
	return /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": "plugin-jira-connection-editor",
		children: [
			/* @__PURE__ */ P(d, {
				id: "plugin-jira-connector-strategy",
				label: g("connector.strategy_label", "Default conflict handling"),
				help: z,
				children: /* @__PURE__ */ P(m, {
					id: "plugin-jira-connector-strategy",
					"data-testid": "plugin-jira-strategy",
					value: N,
					disabled: R,
					options: [
						{
							value: "",
							label: g("connector.strategy_manual", "Review manually")
						},
						{
							value: "prefer_local",
							label: g("connector.strategy_prefer_local", "Prefer IndraMesh values")
						},
						{
							value: "prefer_remote",
							label: g("connector.strategy_prefer_remote", "Prefer Jira values")
						}
					],
					onChange: (e) => {
						p({
							...S.current || {},
							strategy: te(e.target.value)
						});
					}
				})
			}),
			/* @__PURE__ */ P("p", {
				className: "text-xs text-muted-foreground",
				"data-testid": "plugin-jira-strategy-scope",
				children: g("connector.scope_help", "Applies to conflicts found from now on. Conflicts that are already open keep their state.")
			}),
			j && /* @__PURE__ */ P("p", {
				className: "text-xs text-destructive",
				"data-testid": "plugin-jira-connection-load-error",
				children: g("connector.load_failed", "Couldn't load the Jira connection settings. Reopen the dialog to try again.")
			}),
			M && /* @__PURE__ */ F("div", {
				className: "space-y-2",
				"data-testid": "plugin-jira-stale",
				children: [/* @__PURE__ */ P("p", {
					className: "text-xs text-amber-600 dark:text-amber-500",
					children: g("connector.stale_state", "The address changed after this connection was bound, so Jira synchronisation is locked for this record. If the Jira server moved, enter the service account's token for the new address, select the account below and re-bind the connection.")
				}), pe && /* @__PURE__ */ P(c, {
					type: "button",
					variant: "outline",
					size: "sm",
					leftIcon: "link",
					loading: me,
					disabled: me || L,
					onClick: Oe,
					"data-testid": "plugin-jira-rebind",
					children: g("connector.rebind_button", "Re-bind connection")
				})]
			}),
			he && /* @__PURE__ */ P("p", {
				role: "status",
				"aria-live": "polite",
				"data-testid": "plugin-jira-rebind-result",
				className: he === "ok" ? "text-sm text-green-700 dark:text-green-400" : "text-sm text-destructive",
				children: De(he)
			}),
			L && !M && k && !j && /* @__PURE__ */ P("p", {
				className: "text-xs text-amber-600 dark:text-amber-500",
				"data-testid": "plugin-jira-url-changed",
				children: g("connector.url_changed_warning", "You changed the address. Saving it locks Jira synchronisation for this record until you re-bind the connection, and the service accounts' tokens must be entered again for the new address.")
			}),
			/* @__PURE__ */ F("div", {
				className: "space-y-2",
				"data-testid": "plugin-jira-connection-test",
				children: [
					Q && /* @__PURE__ */ P(d, {
						id: "plugin-jira-test-account",
						label: g("task.service_account", "Service account"),
						help: g("connector.account_help", "Saved with the connector settings and preselected for the connection test and Jira tasks."),
						children: Te && Z && ge ? /* @__PURE__ */ P(c, {
							type: "button",
							variant: "outline",
							size: "sm",
							leftIcon: "plus",
							onClick: () => ve(!0),
							"data-testid": "plugin-jira-create-account",
							children: g("connector.create_account_button", "Create service account")
						}) : /* @__PURE__ */ P(m, {
							id: "plugin-jira-test-account",
							"data-testid": "plugin-jira-test-account",
							value: B,
							placeholder: g("task.service_account_placeholder", "Select a service account…"),
							options: J.map((e) => ({
								value: e.id,
								label: e.name
							})),
							disabled: Te || H,
							onChange: (e) => ye(e.target.value)
						})
					}),
					Z && Q && /* @__PURE__ */ P(Z, {
						isOpen: _e,
						onClose: () => ve(!1),
						initialSourceId: y === "source" ? x : "",
						initialTargetId: y === "target" ? x : "",
						onSaved: (e) => {
							e?.id && ye(e.id);
						}
					}),
					Q && /* @__PURE__ */ P(c, {
						type: "button",
						variant: "outline",
						size: "sm",
						leftIcon: "plug-zap",
						loading: H,
						disabled: Ee,
						"data-testid": "plugin-jira-test-button",
						onClick: ke,
						children: g("connector.test_button", "Test connection")
					}),
					Q && /* @__PURE__ */ P("p", {
						className: "text-xs text-muted-foreground",
						"data-testid": "plugin-jira-tested-url",
						children: L ? g("connector.unsaved_url_hint", "Save first to test the address you just entered.") : b(g("connector.tested_url_hint", "Tests the saved address {{url}}."), { url: I || "—" })
					}),
					!Q && /* @__PURE__ */ F("p", {
						className: "text-xs text-muted-foreground",
						"data-testid": "plugin-jira-test-new-record",
						children: [
							b(g("connector.new_record_test_disabled", "Save this {{kind}} first. The connection test is available afterwards: assign a service account to this {{kind}} and test here."), { kind: y }),
							" ",
							Ae
						]
					}),
					Te && /* @__PURE__ */ F("p", {
						className: "text-xs text-muted-foreground",
						"data-testid": "plugin-jira-test-no-accounts",
						children: [
							b(g("connector.no_account_test_disabled", "Add a service account for this {{kind}} to test the connection."), { kind: y }),
							" ",
							Ae
						]
					}),
					ee && /* @__PURE__ */ F("p", {
						role: "status",
						"aria-live": "polite",
						"data-testid": "plugin-jira-test-result",
						className: Me ? "flex items-center gap-2 text-sm text-green-700 dark:text-green-400" : "flex items-center gap-2 text-sm text-destructive",
						children: [/* @__PURE__ */ P(f, {
							name: Me ? "circle-check" : "circle-x",
							size: 12,
							"aria-hidden": "true"
						}), Ne]
					})
				]
			})
		]
	});
}
// ../plugins/jira/frontend/direction-logic.js
var De = [
	"none",
	"pull",
	"push",
	"both"
];
function Oe(e) {
	return De.includes(e) ? e : null;
}
function ke(e) {
	return De.includes(e) ? e : "";
}
function Ae(e, { schemaLevel: t = !1 } = {}) {
	return e == null ? t ? "direction.default_both" : "direction.inherit" : `direction.${e}`;
}
function je(e) {
	return e === "attribute" || e === "object_type" || e === "schema" ? `direction.origin_${e}` : "direction.origin_default";
}
function Me({ value: e }) {
	return {
		status: "saving",
		value: e,
		error: null
	};
}
function Ne({ explicit_direction: e, effective_direction: t, direction_origin: n } = {}) {
	return {
		status: "saved",
		value: e ?? null,
		effective: t,
		origin: n,
		error: null
	};
}
function Pe({ previousValue: e, message: t } = {}) {
	return {
		status: "error",
		value: e ?? null,
		error: t
	};
}
function Fe(e, t = 100) {
	if (!Number.isInteger(t) || t < 1) throw RangeError("chunk size must be an integer >= 1");
	let n = [];
	for (let r = 0; r < e.length; r += t) n.push(e.slice(r, r + t));
	return n;
}
var Ie = /^[0-9]{1,20}$/;
function Le(e) {
	let t = String(e ?? "");
	return Ie.test(t) ? t : null;
}
function Re(e) {
	let t = Le(e);
	return t === null ? null : `/secure/ObjectSchema.jspa?id=${t}`;
}
function ze(e, t) {
	let n = Le(e), r = Le(t);
	return n === null || r === null ? null : `/secure/ObjectSchema.jspa?id=${n}&typeId=${r}`;
}
function Be(e) {
	let t = Le(e);
	return t === null ? null : `/secure/ShowObject.jspa?id=${t}`;
}
function Ve(e, t) {
	if (typeof e != "string" || typeof t != "string" || !t.startsWith("/")) return null;
	let n;
	try {
		n = new URL(e);
	} catch {
		return null;
	}
	if (n.protocol !== "http:" && n.protocol !== "https:" || n.username || n.password) return null;
	let r = n.pathname.endsWith("/") ? n.pathname : `${n.pathname}/`, i;
	try {
		i = new URL(t.replace(/^\/+/, ""), `${n.origin}${r}`);
	} catch {
		return null;
	}
	return i.protocol !== "http:" && i.protocol !== "https:" || i.username || i.password || i.origin !== n.origin ? null : i.toString();
}
// ../plugins/jira/frontend/JiraSections.jsx
var He = {
	SUCCESS: "completed",
	PARTIAL_SUCCESS: "completed",
	FAILED: "failed",
	CANCELLED: "cancelled",
	RUNNING: "running",
	PENDING: "queued"
};
function Ue(e, t) {
	let n = (t || []).join(",");
	return a({
		queryKey: [
			"plugin-jira",
			"links",
			e,
			n
		],
		queryFn: async () => {
			let n = S({ ids: t || [] });
			return (await _.get(`plugins/jira/links/${e}?${n}`)).data?.items || [];
		},
		enabled: (t || []).length > 0,
		retry: !1
	});
}
function We(e) {
	return a({
		queryKey: [
			"plugin-jira",
			"schema-status",
			e
		],
		queryFn: async () => (await _.get(`plugins/jira/schemas/${e}/sync-status`)).data,
		enabled: !!e,
		retry: !1
	});
}
function Ge(e, t) {
	return a({
		queryKey: [
			"plugin-jira",
			"source-connection",
			e
		],
		queryFn: async () => (await _.get(`plugins/jira/connections/source/${e}`)).data?.connection || null,
		enabled: !!e && !!t,
		retry: !1
	});
}
function Ke(e, t, n) {
	let r = Ge(t, n && !!e).data;
	return !e || !r || r.endpoint_kind !== "source" || String(r.endpoint_id) !== String(t) || r.binding !== "live" ? null : Ve(r.base_url, e);
}
function qe({ jiraId: e, href: t }) {
	let { t: n } = D("jira");
	return t ? /* @__PURE__ */ F("a", {
		href: t,
		target: "_blank",
		rel: "noopener noreferrer",
		className: "inline-flex items-center gap-1 text-primary hover:underline underline-offset-4 tabular-nums",
		"data-testid": "plugin-jira-id-link",
		"aria-label": b(n("link.open_in_jira", "Open {{id}} in Jira (opens in a new tab)"), { id: e }),
		children: [e, /* @__PURE__ */ P(f, {
			name: "external-link",
			size: 12,
			"aria-hidden": "true"
		})]
	}) : /* @__PURE__ */ P("span", {
		className: "tabular-nums",
		children: e
	});
}
function Je() {
	let { t: e } = D("jira");
	return /* @__PURE__ */ F("p", {
		className: "flex items-center gap-2 text-sm text-muted-foreground",
		"data-testid": "plugin-jira-section-loading",
		children: [/* @__PURE__ */ P(f, {
			name: "loader-circle",
			size: 14,
			className: "animate-spin motion-reduce:animate-none",
			"aria-hidden": "true"
		}), e("section.loading", "Loading Jira details…")]
	});
}
function Ye({ error: e, onRetry: t }) {
	let { t: n } = D("jira");
	return /* @__PURE__ */ F("div", {
		className: "space-y-2",
		"data-testid": "plugin-jira-section-error",
		children: [/* @__PURE__ */ P("p", {
			role: "alert",
			className: "text-sm text-destructive",
			children: b(n("section.load_error", "Couldn't load the Jira details: {{message}}."), { message: y(e) })
		}), /* @__PURE__ */ P(c, {
			type: "button",
			variant: "outline",
			size: "sm",
			onClick: t,
			children: n("section.retry", "Try again")
		})]
	});
}
function Xe({ children: e }) {
	return /* @__PURE__ */ P("dl", {
		className: "grid gap-4 sm:grid-cols-2",
		children: e
	});
}
function $({ label: e, children: t }) {
	return /* @__PURE__ */ F("div", { children: [/* @__PURE__ */ P("dt", {
		className: "text-xs text-muted-foreground",
		children: e
	}), /* @__PURE__ */ P("dd", {
		className: "mt-1 text-sm",
		children: t
	})] });
}
function Ze({ run: e, neverKey: t, neverFallback: n }) {
	let { t: r } = D("jira"), i = T();
	if (!e) return /* @__PURE__ */ P("span", {
		className: "text-muted-foreground",
		children: r(t, n)
	});
	let a = He[e.status] || "queued", o = e.completed_at || e.started_at, s = a === "failed" ? "circle-x" : a === "running" ? "loader-circle" : "circle-check", c = a === "queued" ? r("section.run_queued", "Queued") : r(`section.run_${a}`, "Completed {{date}}", { date: i(o) });
	return /* @__PURE__ */ F("span", {
		className: "block space-y-1",
		children: [/* @__PURE__ */ F("span", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ P(f, {
				name: s,
				size: 12,
				className: a === "running" ? "animate-spin motion-reduce:animate-none" : void 0,
				"aria-hidden": "true"
			}), c]
		}), e.status === "FAILED" && e.error_message && /* @__PURE__ */ P("span", {
			className: "block whitespace-pre-wrap break-words text-xs text-destructive",
			children: e.error_message
		})]
	});
}
function Qe(e) {
	return {
		status: "idle",
		value: e?.explicit_direction ?? null,
		effective: e?.effective_direction ?? null,
		origin: e?.direction_origin ?? null,
		error: null
	};
}
function $e({ entity: t, entityId: n, item: i, schemaLevel: a = !1 }) {
	let { t: s } = D("jira"), c = w("sync", "trigger"), l = o(), [u, d] = r(() => Qe(i));
	if (e(() => {
		d(Qe(i));
	}, [
		i?.explicit_direction,
		i?.effective_direction,
		i?.direction_origin
	]), !i?.linked) return null;
	let p = u.effective, h = u.origin, g = s(`direction.${p}`, p || ""), v = async (e) => {
		let r = u.value;
		d(Me({ value: e }));
		try {
			let r = await _.put(`plugins/jira/directions/${t}/${n}`, { direction: e });
			d(Ne(r.data || {})), l.invalidateQueries({ queryKey: ["plugin-jira", "links"] }), l.invalidateQueries({ queryKey: ["object-type-attributes"] }), l.invalidateQueries({ queryKey: ["objects"] });
		} catch (e) {
			d(Pe({
				previousValue: r,
				message: y(e)
			}));
		}
	}, x = /* @__PURE__ */ F("span", {
		className: "block text-xs text-muted-foreground",
		children: [
			b(s("direction.effective", "Effective: {{direction}}."), { direction: g }),
			" ",
			s(je(h), et(h))
		]
	});
	return /* @__PURE__ */ F("div", {
		className: "space-y-1",
		children: [
			c ? /* @__PURE__ */ F("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ P(m, {
						className: "w-auto",
						"aria-label": s("direction.label", "Sync direction"),
						"data-testid": `plugin-jira-direction-${t}`,
						value: ke(u.value),
						disabled: u.status === "saving",
						options: [{
							value: "",
							label: s(Ae(null, { schemaLevel: a }), a ? "Default (both directions)" : "Inherit")
						}, ...De.map((e) => ({
							value: e,
							label: s(Ae(e), e)
						}))],
						onChange: (e) => v(Oe(e.target.value))
					}),
					u.status === "saving" && /* @__PURE__ */ P("span", {
						className: "text-xs text-muted-foreground",
						children: s("direction.saving", "Saving…")
					}),
					u.status === "saved" && /* @__PURE__ */ F("span", {
						className: "flex items-center gap-1 text-xs text-green-700 dark:text-green-400",
						children: [/* @__PURE__ */ P(f, {
							name: "circle-check",
							size: 12,
							"aria-hidden": "true"
						}), s("direction.saved", "Saved")]
					})
				]
			}) : /* @__PURE__ */ P("span", {
				className: "block text-sm",
				"data-testid": `plugin-jira-direction-${t}-readonly`,
				children: s(Ae(u.value, { schemaLevel: a }), u.value || "")
			}),
			x,
			u.status === "error" && /* @__PURE__ */ P("span", {
				role: "alert",
				className: "block text-xs text-destructive",
				children: b(s("direction.save_error", "Couldn't save the direction: {{message}}. The previous setting still applies."), { message: u.error })
			}),
			p === "pull" && /* @__PURE__ */ F("span", {
				className: "flex items-center gap-2 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ P(f, {
					name: "lock",
					size: 12,
					"aria-hidden": "true"
				}), s("direction.lock_hint", "Locked in IndraMesh: values change only through a Jira pull.")]
			})
		]
	});
}
function et(e) {
	switch (e) {
		case "attribute": return "Set here.";
		case "object_type": return "Inherited from the object type.";
		case "schema": return "Inherited from the schema.";
		default: return "Default because no level sets a direction.";
	}
}
function tt({ conflicts: e, capped: t }) {
	let { t: n } = D("jira"), r = w("conflicts", "read"), i = t?.pull ? "100+" : String(e?.pull ?? 0), a = t?.push ? "100+" : String(e?.push ?? 0), o = (e?.pull ?? 0) + (e?.push ?? 0) === 0 && !t?.pull && !t?.push;
	return /* @__PURE__ */ F("span", {
		className: "block space-y-1",
		"data-testid": "plugin-jira-open-conflicts",
		children: [o ? n("section.conflicts_none", "None") : b(n("section.conflicts_summary", "{{pull}} from pulls, {{push}} from pushes"), {
			pull: i,
			push: a
		}), !o && r && /* @__PURE__ */ P("a", {
			href: "/plugins/jira/conflicts?status=pending",
			className: "block text-primary hover:underline underline-offset-4",
			children: n("section.review_conflicts", "Review conflicts")
		})]
	});
}
function nt({ schema: t }) {
	let { t: n } = D("jira"), i = o(), s = w("sync", "trigger"), l = t?.source_id, u = t?.id, d = Ge(l, s).data, f = a({
		queryKey: [
			"plugin-jira",
			"adoptable-schemas",
			l
		],
		queryFn: async () => (await _.get(`plugins/jira/schemas/source/${l}/adoptable`)).data?.schemas || [],
		enabled: !!l && s && !!d,
		retry: !1
	}), p = (f.data || []).some((e) => e.id === u), { data: h } = A(l, 0, 50, null, { enabled: !!l && p }), g = U(h || [], Date.now()), [v, x] = r(""), [S, T] = r(""), [E, O] = r(!1);
	e(() => {
		if (v) return;
		let e = re(d?.default_service_account_id, g);
		e && x(e);
	}, [
		d,
		g,
		v
	]);
	let k = a({
		queryKey: [
			"plugin-jira",
			"source-schemas",
			l,
			v
		],
		queryFn: async () => (await _.get(`plugins/jira/schemas/source/${l}`, { params: { service_account_id: v } })).data?.schemas || [],
		enabled: p && !!v,
		retry: !1
	}), j = (k.data || []).filter((e) => !e.core_schema_id).map((e) => ({
		value: String(e.jira_schema_id),
		label: e.key ? `${e.name} (${e.key})` : e.name
	}));
	return !s || !d || d.binding !== "live" || f.isLoading ? null : p ? /* @__PURE__ */ F("div", {
		className: "space-y-2",
		"data-testid": "plugin-jira-schema-link",
		children: [
			/* @__PURE__ */ P("p", {
				className: "text-xs text-muted-foreground",
				children: n("section.link_help", "Link this empty schema to a Jira schema. Nothing is imported yet: the next pull for this Source fills it and keeps this name and key prefix.")
			}),
			/* @__PURE__ */ P(m, {
				id: "plugin-jira-schema-link-account",
				"data-testid": "plugin-jira-schema-link-account",
				value: v,
				placeholder: n("task.service_account_placeholder", "Select a service account…"),
				options: g.map((e) => ({
					value: e.id,
					label: e.name
				})),
				disabled: E,
				onChange: (e) => {
					x(e.target.value), T("");
				}
			}),
			/* @__PURE__ */ P(m, {
				id: "plugin-jira-schema-link-jira",
				"data-testid": "plugin-jira-schema-link-jira",
				value: S,
				placeholder: k.isLoading ? n("task.jira_schema_loading", "Loading Jira schemas…") : n("section.link_jira_placeholder", "Select a Jira schema…"),
				options: j,
				disabled: E || !v,
				onChange: (e) => T(e.target.value)
			}),
			k.isError && /* @__PURE__ */ P("p", {
				className: "text-xs text-destructive",
				"data-testid": "plugin-jira-schema-link-load-error",
				children: b(n("section.link_load_failed", "Couldn't load the Jira schemas: {{message}}."), { message: y(k.error) })
			}),
			/* @__PURE__ */ P(c, {
				type: "button",
				variant: "outline",
				size: "sm",
				leftIcon: "link",
				loading: E,
				disabled: !v || !S || E,
				"data-testid": "plugin-jira-schema-link-button",
				onClick: async () => {
					O(!0);
					try {
						await _.post(`plugins/jira/schemas/${u}/link`, {
							jira_schema_id: S,
							service_account_id: v
						}), C(n("section.link_toast", "Linked to Jira. The next pull for this Source fills this schema.")), i.invalidateQueries({ queryKey: ["plugin-jira", "links"] }), i.invalidateQueries({ queryKey: [
							"plugin-jira",
							"schema-status",
							u
						] }), i.invalidateQueries({ queryKey: [
							"plugin-jira",
							"adoptable-schemas",
							l
						] }), i.invalidateQueries({ queryKey: [
							"plugin-jira",
							"source-schemas",
							l
						] });
					} catch (e) {
						C(b(n("section.link_error", "Couldn't link this schema: {{message}}."), { message: y(e) }), { type: "error" });
					} finally {
						O(!1);
					}
				},
				children: n("section.link_button", "Link to Jira schema")
			})
		]
	}) : /* @__PURE__ */ P("p", {
		className: "text-xs text-muted-foreground",
		"data-testid": "plugin-jira-schema-link-not-empty",
		children: n("section.link_requires_empty", "Only an empty schema (without object types) can be linked to an existing Jira schema here.")
	});
}
function rt({ schema: e }) {
	let { t } = D("jira"), n = e?.id, r = We(n), i = Ue("schema", n ? [n] : []), a = i.data?.[0] || null, o = !!a?.linked, s = Ke(o ? Re(a.jira_id) : null, e?.source_id, o);
	if (!n) return null;
	if (r.isLoading || i.isLoading) return /* @__PURE__ */ P(Je, {});
	if (r.isError || i.isError) return /* @__PURE__ */ P(Ye, {
		error: r.error || i.error,
		onRetry: () => {
			r.refetch(), i.refetch();
		}
	});
	let c = r.data || {}, l = c.link, u = c.open_checkpoints || [];
	return /* @__PURE__ */ F("div", {
		className: "space-y-6",
		"data-testid": "plugin-jira-schema-section",
		children: [/* @__PURE__ */ F("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ P("h3", {
					className: "text-sm font-semibold",
					children: t("section.heading_link_direction", "Link and direction")
				}),
				/* @__PURE__ */ F(Xe, { children: [/* @__PURE__ */ P($, {
					label: t("section.schema_id_label", "Jira schema"),
					children: o ? /* @__PURE__ */ P(qe, {
						jiraId: a.jira_id,
						href: s
					}) : /* @__PURE__ */ F("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ P("span", {
							className: "text-muted-foreground",
							children: t("section.unlinked_schema", "This schema isn't linked to Jira. Run a Jira pull for its Source to link it.")
						}), /* @__PURE__ */ P(nt, { schema: e })]
					})
				}), o && /* @__PURE__ */ P($, {
					label: t("direction.label", "Sync direction"),
					children: /* @__PURE__ */ P($e, {
						entity: "schema",
						entityId: n,
						item: a,
						schemaLevel: !0
					})
				})] }),
				l?.binding === "stale" && /* @__PURE__ */ F("p", {
					className: "flex items-start gap-2 text-xs text-amber-600 dark:text-amber-500",
					"data-testid": "plugin-jira-schema-stale",
					children: [/* @__PURE__ */ P(f, {
						name: "triangle-alert",
						size: 12,
						"aria-hidden": "true"
					}), t("section.stale", "Out of date: the Source now points to a different Jira address. Run a pull to relink this schema.")]
				})
			]
		}), /* @__PURE__ */ F("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ P("h3", {
				className: "text-sm font-semibold",
				children: t("section.heading_status", "Status")
			}), /* @__PURE__ */ F(Xe, { children: [
				/* @__PURE__ */ P($, {
					label: t("section.last_pull", "Last pull"),
					children: /* @__PURE__ */ P(Ze, {
						run: c.last_pull,
						neverKey: "section.never_pulled",
						neverFallback: "Never pulled"
					})
				}),
				/* @__PURE__ */ P($, {
					label: t("section.last_push", "Last push"),
					children: /* @__PURE__ */ P(Ze, {
						run: c.last_push,
						neverKey: "section.never_pushed",
						neverFallback: "Never pushed"
					})
				}),
				/* @__PURE__ */ P($, {
					label: t("section.unfinished_pulls", "Unfinished pulls"),
					children: u.length === 0 ? /* @__PURE__ */ P("span", {
						className: "text-muted-foreground",
						children: t("section.unfinished_none", "None")
					}) : /* @__PURE__ */ F("span", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ P(f, {
							name: "triangle-alert",
							size: 12,
							"aria-hidden": "true"
						}), t(u.length === 1 ? "section.unfinished_one" : "section.unfinished_other", u.length === 1 ? "{{count}} object type resumes on the next pull" : "{{count}} object types resume on the next pull", { count: u.length })]
					})
				}),
				/* @__PURE__ */ P($, {
					label: t("section.open_conflicts", "Open conflicts"),
					children: /* @__PURE__ */ P(tt, {
						conflicts: c.open_conflicts,
						capped: c.open_conflicts_capped
					})
				})
			] })]
		})]
	});
}
function it(e) {
	let t = e || [], n = Fe(t);
	return a({
		queryKey: [
			"plugin-jira",
			"links",
			"attribute",
			t.join(",")
		],
		queryFn: async () => {
			let e = [];
			for (let t of n) {
				let n = S({ ids: t }), r = await _.get(`plugins/jira/links/attribute?${n}`);
				e.push(...r.data?.items || []);
			}
			return e;
		},
		enabled: t.length > 0,
		retry: !1
	});
}
function at({ objectType: e }) {
	let { t } = D("jira"), n = e?.id, r = e?.schema_id, i = Ue("object_type", n ? [n] : []), a = E(n), o = a.data || [], s = it(o.map((e) => e.id)), c = O(r), l = Ue("schema", r ? [r] : []), u = i.data?.[0] || null, d = !!u?.linked, f = l.data?.[0] || null, p = f?.linked ? f.jira_id : null, m = Ke(d ? ze(p, u.jira_id) : null, c.data?.source_id, d);
	if (!n) return null;
	if (i.isLoading || a.isLoading || s.isLoading) return /* @__PURE__ */ P(Je, {});
	if (i.isError || a.isError || s.isError) return /* @__PURE__ */ P(Ye, {
		error: i.error || a.error || s.error,
		onRetry: () => {
			i.refetch(), a.refetch(), s.refetch();
		}
	});
	if (!d) return /* @__PURE__ */ P("p", {
		className: "text-sm text-muted-foreground",
		"data-testid": "plugin-jira-object-type-unlinked",
		children: t("section.unlinked_object_type", "This object type isn't linked to Jira.")
	});
	let h = new Map((s.data || []).map((e) => [e.id, e]));
	return /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": "plugin-jira-object-type-section",
		children: [/* @__PURE__ */ F(Xe, { children: [/* @__PURE__ */ P($, {
			label: t("section.object_type_id_label", "Jira object type ID"),
			children: /* @__PURE__ */ P(qe, {
				jiraId: u.jira_id,
				href: m
			})
		}), /* @__PURE__ */ P($, {
			label: t("direction.label", "Sync direction"),
			children: /* @__PURE__ */ P($e, {
				entity: "object_type",
				entityId: n,
				item: u
			})
		})] }), /* @__PURE__ */ F("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ P("h3", {
				className: "text-sm font-semibold",
				children: t("section.heading_attributes", "Attributes")
			}), /* @__PURE__ */ P("div", {
				className: "rounded-lg border overflow-x-auto",
				children: /* @__PURE__ */ F("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ P("thead", { children: /* @__PURE__ */ F("tr", {
						className: "border-b text-left text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ P("th", {
								className: "px-4 py-3 font-medium",
								children: t("section.attribute_name", "Attribute")
							}),
							/* @__PURE__ */ P("th", {
								className: "px-4 py-3 font-medium",
								children: t("section.attribute_jira_id", "Jira ID")
							}),
							/* @__PURE__ */ P("th", {
								className: "px-4 py-3 font-medium",
								children: t("section.sync_direction_column", "Sync direction")
							}),
							/* @__PURE__ */ P("th", {
								className: "px-4 py-3 font-medium",
								children: t("section.effective_direction_column", "Effective direction")
							})
						]
					}) }), /* @__PURE__ */ P("tbody", { children: o.map((e) => {
						let n = h.get(e.id);
						return /* @__PURE__ */ F("tr", {
							className: "border-b last:border-0",
							"data-testid": `plugin-jira-attribute-${e.id}`,
							children: [
								/* @__PURE__ */ P("td", {
									className: "px-4 py-3",
									children: e.name
								}),
								/* @__PURE__ */ P("td", {
									className: "px-4 py-3 tabular-nums",
									children: n?.linked ? n.jira_id : /* @__PURE__ */ P("span", {
										className: "text-muted-foreground",
										children: t("section.not_in_jira", "Not in Jira")
									})
								}),
								/* @__PURE__ */ P("td", {
									className: "px-4 py-3",
									children: n?.linked ? /* @__PURE__ */ P($e, {
										entity: "attribute",
										entityId: e.id,
										item: n
									}) : /* @__PURE__ */ P("span", {
										className: "text-muted-foreground",
										children: "—"
									})
								}),
								/* @__PURE__ */ P("td", {
									className: "px-4 py-3 text-xs text-muted-foreground",
									children: n?.linked ? b(t("direction.effective", "Effective: {{direction}}."), { direction: t(`direction.${n.effective_direction}`, n.effective_direction || "") }) : ""
								})
							]
						}, e.id);
					}) })]
				})
			})]
		})]
	});
}
function ot({ object: e }) {
	let { t } = D("jira"), n = w("sync", "trigger"), i = o(), [a, s] = r(!1), l = e?.id, u = Ue("object", l ? [l] : []), d = O(e?.schema_id), p = u.data?.[0] || null, m = !!p?.linked, h = Ke(m ? Be(p.jira_id) : null, d.data?.source_id, m);
	if (!l) return null;
	if (u.isLoading) return /* @__PURE__ */ P(Je, {});
	if (u.isError) return /* @__PURE__ */ P(Ye, {
		error: u.error,
		onRetry: () => u.refetch()
	});
	if (!m) return /* @__PURE__ */ P("p", {
		className: "text-sm text-muted-foreground",
		"data-testid": "plugin-jira-object-unlinked",
		children: t("section.unlinked_object", "This object isn't linked to Jira.")
	});
	let g = !p.is_detached, x = e?.name ?? "";
	return /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": "plugin-jira-object-section",
		children: [
			/* @__PURE__ */ F(Xe, { children: [p.jira_key ? /* @__PURE__ */ P($, {
				label: t("section.object_label", "Jira object"),
				children: /* @__PURE__ */ F("span", {
					className: "flex flex-wrap items-baseline gap-2",
					children: [/* @__PURE__ */ P(qe, {
						jiraId: p.jira_key,
						href: h
					}), /* @__PURE__ */ P("span", {
						className: "text-xs text-muted-foreground tabular-nums",
						children: b(t("section.object_id_hint", "ID {{id}}"), { id: p.jira_id })
					})]
				})
			}) : /* @__PURE__ */ P($, {
				label: t("section.object_id_label", "Jira object ID"),
				children: /* @__PURE__ */ P(qe, {
					jiraId: p.jira_id,
					href: h
				})
			}), /* @__PURE__ */ P($, {
				label: t("section.sync_label", "Sync"),
				children: /* @__PURE__ */ F("span", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ P(f, {
						name: g ? "refresh-cw" : "unlink",
						size: 14,
						"aria-hidden": "true"
					}), g ? t("section.object_syncing", "Syncing with Jira") : t("section.object_detached", "Detached from Jira")]
				})
			})] }),
			g && /* @__PURE__ */ F("p", {
				className: "flex items-start gap-2 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ P(f, {
					name: "lock",
					size: 12,
					"aria-hidden": "true",
					className: "mt-0.5"
				}), t("section.object_lock_hint", "Values of pull-only attributes are locked here and change only through a Jira pull. Detach the object to edit them.")]
			}),
			n && /* @__PURE__ */ P("div", {
				className: "flex flex-wrap gap-2",
				children: /* @__PURE__ */ P(c, {
					type: "button",
					variant: "outline",
					size: "sm",
					leftIcon: g ? "unlink" : "link",
					loading: a,
					onClick: async () => {
						let e = g;
						if (await v({
							message: b(e ? t("section.detach_confirm", "Detach “{{name}}” from Jira? Its values stay as they are and become editable here. Pulls and pushes skip this object until you reattach it.") : t("section.reattach_confirm", "Reattach “{{name}}” to Jira? Pull-only values lock again, and the next pull replaces them with the values from Jira."), { name: x }),
							danger: !1
						})) {
							s(!0);
							try {
								await _.put(`plugins/jira/objects/${l}/detach`, { detached: e }), C(b(e ? t("section.detach_toast", "Detached “{{name}}” from Jira.") : t("section.reattach_toast", "Reattached “{{name}}” to Jira."), { name: x })), i.invalidateQueries({ queryKey: ["plugin-jira", "links"] }), i.invalidateQueries({ queryKey: ["object", l] }), i.invalidateQueries({ queryKey: ["plugin-item-badges"] });
							} catch (n) {
								let r = n?.response?.status === 409 ? t("section.detach_stale", "This object's Jira link is out of date. Run a pull for its Source, then try again.") : b(e ? t("section.detach_error", "Couldn't detach “{{name}}”: {{message}}.") : t("section.reattach_error", "Couldn't reattach “{{name}}”: {{message}}."), {
									name: x,
									message: y(n)
								});
								C(r, { type: "error" });
							} finally {
								s(!1);
							}
						}
					},
					"data-testid": "plugin-jira-object-toggle",
					children: g ? t("section.detach_button", "Detach from Jira") : t("section.reattach_button", "Reattach to Jira")
				})
			})
		]
	});
}
var st = [
	"pending",
	"resolved_keep_local",
	"resolved_keep_remote",
	"resolved_auto"
], ct = {
	pending: "conflicts.status.pending",
	resolved_keep_local: "conflicts.status.resolved_keep_local",
	resolved_keep_remote: "conflicts.status.resolved_keep_remote",
	resolved_auto: "conflicts.status.resolved_auto"
}, lt = {
	integer: "value_integer",
	double: "value_float",
	float: "value_float",
	number: "value_float",
	boolean: "value_boolean",
	date: "value_datetime",
	datetime: "value_datetime",
	json: "value_struct",
	status: "value_struct"
};
function ut(e) {
	return lt[e] || "value_simple";
}
function dt(e) {
	return e === "date" || e === "datetime";
}
function ft(e) {
	return !e || typeof e != "object" || e.v !== 1 || !Array.isArray(e.items) ? null : e;
}
function pt(e, t) {
	let n;
	try {
		n = JSON.parse(e);
	} catch {
		return String(e);
	}
	let r = ut(t);
	if (r === "value_struct") return n;
	if (n && typeof n == "object" && !Array.isArray(n)) {
		if (Object.prototype.hasOwnProperty.call(n, r)) return n[r];
		let e = Object.keys(n);
		if (e.length === 1) return n[e[0]];
	}
	return n;
}
function mt(e) {
	let t = ft(e);
	return t ? t.kind === "reference" ? t.items.map((e) => ({
		kind: "reference",
		objectId: e?.object_id || null,
		jiraObjectId: e?.jira_object_id || null,
		value: null
	})) : t.items.map((e) => ({
		kind: "scalar",
		objectId: null,
		jiraObjectId: null,
		value: pt(e, t.data_type)
	})) : [];
}
function ht(e, t) {
	return e.kind === "reference" ? `ref:${e.objectId || ""}:${e.jiraObjectId || ""}` : `val:${t}:${JSON.stringify(e.value)}`;
}
function gt(e) {
	return mt(e).filter((e) => e.objectId).map((e) => e.objectId);
}
function _t(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.forEach((e) => {
		let r = ht(e, t);
		n.set(r, (n.get(r) || 0) + 1);
	}), n;
}
function vt(e, t) {
	let n = mt(e), r = mt(t), i = _t(n, e?.data_type), a = _t(r, t?.data_type), o = (e, t, n, r) => e.map((e) => {
		let t = ht(e, r);
		return {
			...e,
			key: t,
			shared: (n.get(t) || 0) > 0
		};
	}).sort((e, t) => Number(e.shared) - Number(t.shared)), s = 0;
	return i.forEach((e, t) => {
		(a.get(t) || 0) === 0 && (s += 1);
	}), a.forEach((e, t) => {
		(i.get(t) || 0) === 0 && (s += 1);
	}), {
		left: o(n, i, a, e?.data_type),
		right: o(r, a, i, t?.data_type),
		differCount: s
	};
}
function yt(e) {
	let t = new URLSearchParams(e || ""), n = t.get("status"), r = t.get("direction");
	return {
		status: st.includes(n) ? n : "pending",
		direction: r === "pull" || r === "push" ? r : null,
		schemaId: t.get("schema") || null
	};
}
function bt(e, t = "") {
	let n = new URLSearchParams(t || "");
	return e.status && e.status !== "pending" ? n.set("status", e.status) : n.delete("status"), e.direction ? n.set("direction", e.direction) : n.delete("direction"), e.schemaId ? n.set("schema", e.schemaId) : n.delete("schema"), n.toString();
}
function xt(e, t) {
	let n = {
		status: e.status || "pending",
		limit: 50,
		offset: t
	};
	return e.direction && (n.direction = e.direction), e.schemaId && (n.schema_id = e.schemaId), n;
}
function St(e, t) {
	let n = /* @__PURE__ */ new Set(), r = [];
	return [...e || [], ...t || []].forEach((e) => {
		e && !n.has(e.id) && (n.add(e.id), r.push(e));
	}), r;
}
// ../plugins/jira/frontend/JiraConflictsPage.jsx
var Ct = [
	"pending",
	"resolved_keep_local",
	"resolved_keep_remote",
	"resolved_auto"
];
async function wt(e, t) {
	let { data: n } = await _.get("plugins/jira/conflicts", { params: xt(e, t) });
	return n;
}
async function Tt(e) {
	if (!e.length) return /* @__PURE__ */ new Map();
	let t = S({ ids: e }), { data: n } = await _.get(`plugins/jira/conflicts/object-names?${t}`), r = /* @__PURE__ */ new Map();
	return (n?.items || []).forEach((e) => r.set(e.id, e.name)), r;
}
function Et(e) {
	let n = t(() => [...new Set(gt(e.local).concat(gt(e.remote)))], [e]);
	return a({
		queryKey: [
			"jira-conflict-names",
			e.id,
			n
		],
		queryFn: () => Tt(n),
		enabled: n.length > 0
	});
}
function Dt(e, t, n, r) {
	return e == null || e === "" ? n("conflicts.no_value", "No value") : typeof e == "boolean" ? e ? n("conflicts.value.yes", "Yes") : n("conflicts.value.no", "No") : dt(t) ? r(e) : typeof e == "object" ? JSON.stringify(e) : String(e);
}
function Ot(e, t) {
	let n = e?.response?.status, r = e?.response?.data?.detail;
	if (n === 409) {
		if (r?.error?.code === "CONFLICT_DIRECTION_NOT_BOTH") return t("conflicts.error.direction", "This attribute no longer syncs both ways, so the conflict can't be resolved here. Set its direction to Both directions first.");
		let e = typeof r == "string" ? r : JSON.stringify(r || "");
		return /link|binding/i.test(e) ? t("conflicts.error.no_link", "This object isn't linked to Jira anymore, or its link is out of date. Run a pull for its Source, then review the conflict again.") : t("conflicts.error.stale_version", "Someone else changed this conflict. The list is refreshed, so review it again.");
	}
	return b(n === 502 ? t("conflicts.error.jira", "Jira didn't accept the change: {{message}}. The conflict stays open.") : t("conflicts.error.generic", "The conflict could not be resolved: {{message}}."), { message: y(e) });
}
function kt({ item: e, side: t, names: n, dataType: r, t: i, formatDate: a }) {
	let o = b(i("conflicts.reference_fallback", "Jira object {{id}}"), { id: e.jiraObjectId || e.objectId || "" }), s = e.kind === "reference" ? e.objectId && n.get(e.objectId) || o : Dt(e.value, r, i, a), c = t === "left" ? i("conflicts.item.not_in_jira", "Not in Jira") : i("conflicts.item.not_in_indramesh", "Not in IndraMesh");
	return /* @__PURE__ */ F("li", {
		className: "space-y-0.5",
		children: [e.shared ? /* @__PURE__ */ P("span", {
			className: "whitespace-pre-wrap break-words text-muted-foreground",
			children: s
		}) : /* @__PURE__ */ P("span", {
			className: "inline-block whitespace-pre-wrap break-words rounded-sm bg-muted px-2 py-1 text-foreground",
			children: s
		}), !e.shared && /* @__PURE__ */ P("p", {
			className: "text-xs text-muted-foreground",
			children: c
		})]
	});
}
function At({ conflict: n, canManage: a, onResolved: s, t: l, formatDate: u }) {
	let d = Et(n).data || /* @__PURE__ */ new Map(), f = t(() => vt(n.local, n.remote), [n]), p = (A(n.source_id, 0, 50, n.target_id).data || []).map((e) => ({
		value: e.id,
		label: e.name || e.username || e.id
	})), [h, g] = r(p.length === 1 ? p[0].value : ""), v = p.length === 1 ? p[0].value : "";
	e(() => {
		!h && v && g(v);
	}, [h, v]);
	let [y, x] = r(null), [S, w] = r(null), T = o(), E = i({
		mutationFn: (e) => _.post(`plugins/jira/conflicts/${n.id}/resolve`, {
			resolution: e,
			version: n.version,
			service_account_id: h
		}),
		onSuccess: (e, t) => {
			T.invalidateQueries({ queryKey: ["jira-conflicts"] }), T.invalidateQueries({ queryKey: ["jira-conflict-count"] }), T.invalidateQueries({ queryKey: ["jira-conflicts-schemas"] }), C(b(t === "keep_local" ? l("conflicts.toast.keep_local", "Kept IndraMesh values for {{attribute}} on “{{object}}”.") : l("conflicts.toast.keep_remote", "Kept Jira values for {{attribute}} on “{{object}}”."), {
				attribute: n.attribute_name,
				object: n.object_name
			})), s();
		},
		onError: (e) => {
			let t = Ot(e, l);
			e?.response?.status === 409 ? (T.invalidateQueries({ queryKey: ["jira-conflicts"] }), T.invalidateQueries({ queryKey: ["jira-conflict-count"] }), C(t), s()) : w(t);
		},
		onSettled: () => x(null)
	}), D = n.local?.cardinality === "single" ? l("conflicts.detail.summary_plain", "IndraMesh and Jira have different values.") : f.differCount === 1 ? b(l("conflicts.detail.summary_one", "{{count}} value differs between IndraMesh and Jira."), { count: 1 }) : b(l("conflicts.detail.summary_other", "{{count}} values differ between IndraMesh and Jira."), { count: f.differCount }), O = [{
		side: "left",
		title: l("conflicts.detail.left", "In IndraMesh ({{count}})"),
		items: f.left,
		dataType: n.local?.data_type
	}, {
		side: "right",
		title: l("conflicts.detail.right", "In Jira ({{count}})"),
		items: f.right,
		dataType: n.remote?.data_type
	}], k = {
		resolved_keep_local: "conflicts.resolved.keep_local",
		resolved_keep_remote: "conflicts.resolved.keep_remote",
		resolved_auto: "conflicts.resolved.auto"
	}[n.status];
	return /* @__PURE__ */ F("div", {
		className: "space-y-4",
		"data-testid": `jira-conflicts-detail-${n.id}`,
		children: [
			/* @__PURE__ */ P("p", {
				className: "text-sm",
				children: D
			}),
			/* @__PURE__ */ P("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: O.map((e) => /* @__PURE__ */ F("div", { children: [/* @__PURE__ */ P("h2", {
					className: "text-sm font-semibold",
					children: b(e.title, { count: e.items.length })
				}), e.items.length === 0 ? /* @__PURE__ */ P("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: l("conflicts.no_value", "No value")
				}) : /* @__PURE__ */ P("ul", {
					className: "mt-2 max-h-80 space-y-2 overflow-y-auto",
					children: e.items.map((t, n) => /* @__PURE__ */ P(kt, {
						item: t,
						side: e.side,
						names: d,
						dataType: e.dataType,
						t: l,
						formatDate: u
					}, `${t.key}-${n}`))
				})] }, e.side))
			}),
			n.status === "pending" && a && /* @__PURE__ */ F("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ P(m, {
						id: `jira-conflicts-account-${n.id}`,
						"data-testid": `jira-conflicts-account-${n.id}`,
						"aria-label": l("conflicts.account.label", "Service account"),
						value: h,
						disabled: p.length === 0,
						placeholder: l("conflicts.account.placeholder", "Select a service account…"),
						options: p,
						onChange: (e) => g(e.target.value)
					}),
					/* @__PURE__ */ P("p", {
						className: "text-xs text-muted-foreground",
						children: p.length === 0 ? b(l("conflicts.account.none_help", "This conflict has no eligible service account yet. Add one under Service accounts."), {}) : l("conflicts.account.help", "Used to write the kept values.")
					}),
					p.length === 0 && /* @__PURE__ */ P(I, {
						to: "/configuration/service-accounts",
						className: "text-xs text-primary underline-offset-4 hover:underline",
						children: l("conflicts.account.manage", "Manage service accounts")
					}),
					/* @__PURE__ */ F("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ P(c, {
							variant: "outline",
							size: "sm",
							"data-testid": `jira-conflicts-keep-local-${n.id}`,
							disabled: !h || E.isPending,
							loading: y === "keep_local",
							onClick: () => {
								w(null), x("keep_local"), E.mutate("keep_local");
							},
							children: l("conflicts.action.keep_local", "Keep IndraMesh values")
						}), /* @__PURE__ */ P(c, {
							variant: "outline",
							size: "sm",
							"data-testid": `jira-conflicts-keep-remote-${n.id}`,
							disabled: !h || E.isPending,
							loading: y === "keep_remote",
							onClick: () => {
								w(null), x("keep_remote"), E.mutate("keep_remote");
							},
							children: l("conflicts.action.keep_remote", "Keep Jira values")
						})]
					}),
					/* @__PURE__ */ P("p", {
						className: "text-xs text-muted-foreground",
						children: l("conflicts.action.consequence", "Keep IndraMesh values writes these values to Jira. Keep Jira values replaces them in IndraMesh.")
					}),
					S && /* @__PURE__ */ P("p", {
						className: "text-xs text-destructive",
						role: "alert",
						children: S
					})
				]
			}),
			n.status !== "pending" && k && /* @__PURE__ */ P("p", {
				className: "text-xs text-muted-foreground",
				children: b(l(k, "Resolved on {{date}}."), { date: u(n.resolved_at) })
			})
		]
	});
}
function jt({ conflict: e, open: t, onToggle: n, onResolved: r, names: i, canManage: a, t: o, formatDate: s }) {
	let l = e.status === "pending";
	return /* @__PURE__ */ F(N, { children: [/* @__PURE__ */ F("tr", {
		"data-testid": `jira-conflicts-row-${e.id}`,
		children: [
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-sm font-semibold",
				children: e.object_name
			}),
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-sm text-muted-foreground",
				children: e.attribute_name
			}),
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-sm text-muted-foreground",
				children: i.get(e.schema_id) || ""
			}),
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-sm",
				children: e.direction === "pull" ? o("conflicts.direction.pull", "Pull") : o("conflicts.direction.push", "Push")
			}),
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-sm",
				children: s(e.updated_at)
			}),
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-sm",
				children: o(ct[e.status], e.status)
			}),
			/* @__PURE__ */ P("td", {
				className: "px-4 py-3 text-right",
				children: /* @__PURE__ */ P(c, {
					variant: "outline",
					size: "sm",
					"aria-expanded": t,
					"aria-controls": `jira-conflicts-detail-${e.id}`,
					"aria-label": b(l ? o("conflicts.row.review_aria", "Review conflict for {{attribute}} on “{{object}}”") : o("conflicts.row.details_aria", "Show details for {{attribute}} on “{{object}}”"), {
						attribute: e.attribute_name,
						object: e.object_name
					}),
					"data-testid": `jira-conflicts-review-${e.id}`,
					onClick: n,
					children: l ? o("conflicts.row.review", "Review") : o("conflicts.row.details", "Details")
				})
			})
		]
	}), t && /* @__PURE__ */ P("tr", { children: /* @__PURE__ */ P("td", {
		colSpan: 7,
		id: `jira-conflicts-detail-${e.id}`,
		className: "border-l-2 border-primary bg-muted/20 px-4 py-4",
		onKeyDown: (e) => {
			e.key === "Escape" && (e.stopPropagation(), n());
		},
		children: /* @__PURE__ */ P(At, {
			conflict: e,
			canManage: a,
			onResolved: r,
			t: o,
			formatDate: s
		})
	}) })] });
}
function Mt() {
	let { data: e } = a({
		queryKey: ["jira-conflict-count"],
		queryFn: async () => (await _.get("plugins/jira/conflicts/count")).data,
		staleTime: 3e4
	});
	return e?.pending ?? 0;
}
function Nt(e) {
	return e >= 100 ? x("jira", "conflicts.nav.badge_overflow", { defaultValue: "More than 99 open Jira conflicts" }) : x("jira", e === 1 ? "conflicts.nav.badge_one" : "conflicts.nav.badge_other", {
		count: e,
		defaultValue: e === 1 ? "{{count}} open Jira conflict" : "{{count}} open Jira conflicts"
	});
}
function Pt(e) {
	typeof document < "u" && requestAnimationFrame(() => {
		document.querySelector(`[data-testid="jira-conflicts-review-${e}"]`)?.focus?.();
	});
}
function Ft() {
	let { t: e } = D("jira"), n = T(), i = w("conflicts", "read"), o = w("conflicts", "manage"), [s, l] = L(), [d, f] = r(null), [_, v] = r(0), [x, S] = r([]), C = t(() => yt(s.toString()), [s]), E = C.status !== "pending" || !!C.direction || !!C.schemaId, O = k(null, 0, 200, { enabled: i }), A = t(() => {
		let e = /* @__PURE__ */ new Map();
		return (O.data?.items || O.data || []).forEach((t) => e.set(t.id, t.name)), e;
	}, [O.data]), j = a({
		queryKey: [
			"jira-conflicts",
			C,
			_
		],
		queryFn: () => wt(C, _),
		enabled: i,
		placeholderData: (e) => e
	}), M = t(() => St(x, j.data?.items), [x, j.data]), N = (e) => {
		f(null), v(0), S([]), l(bt({
			...C,
			...e
		}), { replace: !0 });
	}, I = () => f(null), R = (e) => {
		let t = M.findIndex((t) => t.id === e), n = t >= 0 ? M[t + 1] : null;
		f(null), n ? Pt(n.id) : typeof document < "u" && document.querySelector("[data-testid=\"jira-conflicts-page\"]")?.focus?.();
	};
	if (!i) return /* @__PURE__ */ F("div", {
		className: "space-y-6",
		"data-testid": "jira-conflicts-page",
		children: [/* @__PURE__ */ P(p, {
			title: e("conflicts.page.title", "Jira conflicts"),
			icon: "git-compare"
		}), /* @__PURE__ */ P(u, {
			variant: "error",
			"data-testid": "jira-conflicts-no-access",
			title: e("conflicts.page.no_access_title", "You don't have access to Jira conflicts"),
			description: e("conflicts.page.no_access", "Ask an administrator for the Conflicts read permission.")
		})]
	});
	let z = j.isPending && M.length === 0;
	return /* @__PURE__ */ F("div", {
		className: "space-y-6",
		tabIndex: -1,
		"data-testid": "jira-conflicts-page",
		children: [
			/* @__PURE__ */ P(p, {
				title: e("conflicts.page.title", "Jira conflicts"),
				description: e("conflicts.page.description", "Values that changed in both IndraMesh and Jira since the last sync. Compare both sides, then choose which values to keep."),
				icon: "git-compare"
			}),
			/* @__PURE__ */ F("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ F("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ P("span", {
							className: "text-muted-foreground",
							children: e("conflicts.filter.schema", "Schema")
						}), /* @__PURE__ */ P(m, {
							"aria-label": e("conflicts.filter.schema", "Schema"),
							"data-testid": "jira-conflicts-filter-schema",
							value: C.schemaId || "",
							options: [{
								value: "",
								label: e("conflicts.filter.schema_all", "All schemas")
							}, ...(O.data?.items || O.data || []).map((e) => ({
								value: e.id,
								label: e.name
							}))],
							onChange: (e) => N({ schemaId: e.target.value || null })
						})]
					}),
					/* @__PURE__ */ F("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ P("span", {
							className: "text-muted-foreground",
							children: e("conflicts.filter.direction", "Found during")
						}), /* @__PURE__ */ P(m, {
							"aria-label": e("conflicts.filter.direction", "Found during"),
							"data-testid": "jira-conflicts-filter-direction",
							value: C.direction || "",
							options: [
								{
									value: "",
									label: e("conflicts.filter.direction_all", "Pulls and pushes")
								},
								{
									value: "pull",
									label: e("conflicts.filter.direction_pull", "Pulls")
								},
								{
									value: "push",
									label: e("conflicts.filter.direction_push", "Pushes")
								}
							],
							onChange: (e) => N({ direction: e.target.value || null })
						})]
					}),
					/* @__PURE__ */ F("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ P("span", {
							className: "text-muted-foreground",
							children: e("conflicts.filter.status", "Status")
						}), /* @__PURE__ */ P(m, {
							"aria-label": e("conflicts.filter.status", "Status"),
							"data-testid": "jira-conflicts-filter-status",
							value: C.status,
							options: Ct.map((t) => ({
								value: t,
								label: e(ct[t], t)
							})),
							onChange: (e) => N({ status: e.target.value })
						})]
					})
				]
			}),
			z ? /* @__PURE__ */ P(g, {
				rows: 5,
				cols: 7
			}) : j.isError ? /* @__PURE__ */ P(u, {
				variant: "error",
				"data-testid": "jira-conflicts-error",
				title: e("conflicts.page.load_error_title", "Couldn't load Jira conflicts"),
				description: b(e("conflicts.page.load_error", "Couldn't load Jira conflicts: {{message}}. Reload the page to try again."), { message: y(j.error) })
			}) : M.length === 0 ? E ? /* @__PURE__ */ P(u, {
				variant: "no-results",
				"data-testid": "jira-conflicts-no-results",
				title: e("conflicts.page.no_results_title", "No conflicts match these filters"),
				description: e("conflicts.page.no_results_body", "Change the schema, direction or status filter to see other conflicts.")
			}) : /* @__PURE__ */ P(u, {
				variant: "empty",
				"data-testid": "jira-conflicts-empty",
				title: e("conflicts.page.empty_title", "No open Jira conflicts"),
				description: e("conflicts.page.empty_body", "When a value changes in both IndraMesh and Jira between syncs, the conflict appears here for you to decide.")
			}) : /* @__PURE__ */ F(h, {
				"data-testid": "jira-conflicts-table",
				children: [/* @__PURE__ */ P("thead", { children: /* @__PURE__ */ F("tr", {
					className: "border-b",
					children: [
						/* @__PURE__ */ P("th", {
							className: "text-left px-4 py-2 text-xs font-semibold",
							children: e("conflicts.column.object", "Object")
						}),
						/* @__PURE__ */ P("th", {
							className: "text-left px-4 py-2 text-xs font-semibold",
							children: e("conflicts.column.attribute", "Attribute")
						}),
						/* @__PURE__ */ P("th", {
							className: "text-left px-4 py-2 text-xs font-semibold",
							children: e("conflicts.column.schema", "Schema")
						}),
						/* @__PURE__ */ P("th", {
							className: "text-left px-4 py-2 text-xs font-semibold",
							children: e("conflicts.column.direction", "Found during")
						}),
						/* @__PURE__ */ P("th", {
							className: "text-left px-4 py-2 text-xs font-semibold",
							children: e("conflicts.column.changed", "Last changed")
						}),
						/* @__PURE__ */ P("th", {
							className: "text-left px-4 py-2 text-xs font-semibold",
							children: e("conflicts.column.status", "Status")
						}),
						/* @__PURE__ */ P("th", {
							className: "px-4 py-2 text-right text-xs font-semibold",
							children: /* @__PURE__ */ P("span", {
								className: "sr-only",
								children: e("conflicts.column.actions", "Actions")
							})
						})
					]
				}) }), /* @__PURE__ */ P("tbody", { children: M.map((t) => /* @__PURE__ */ P(jt, {
					conflict: t,
					open: d === t.id,
					onToggle: () => {
						d === t.id ? (I(), Pt(t.id)) : f(t.id);
					},
					onResolved: () => R(t.id),
					names: A,
					canManage: o,
					t: e,
					formatDate: n
				}, t.id)) })]
			}),
			!z && j.data?.next_offset !== null && j.data?.next_offset !== void 0 && /* @__PURE__ */ P(c, {
				variant: "outline",
				size: "sm",
				"data-testid": "jira-conflicts-load-more",
				loading: j.isFetching && _ > 0,
				onClick: () => {
					S(M), v(j.data.next_offset);
				},
				children: e("conflicts.load_more", "Load more conflicts")
			})
		]
	});
}
// ../plugins/jira/frontend/badge-logic.js
var It = "jira";
function Lt(e) {
	return e === It;
}
var Rt = {
	label: "Jira",
	labelKey: "badge.media.label",
	title: "Imported from Jira. Read-only here.",
	titleKey: "badge.media.title",
	icon: "link"
};
function zt(e) {
	return Lt(e) ? { ...Rt } : null;
}
function Bt({ ids: e, context: t } = {}) {
	let n = t?.itemsById || {}, r = /* @__PURE__ */ new Map();
	for (let t of e || []) {
		let e = zt(n[t]);
		e && r.set(t, [e]);
	}
	return r;
}
function Vt(e, t = 100) {
	return Fe((e || []).filter(Boolean), t);
}
function Ht(e) {
	if (!e?.linked || !e.jira_id) return null;
	let t = String(e.jira_id), n = e.jira_key ? String(e.jira_key) : null, r = n ? `${n} (id ${t})` : t;
	return e.is_detached ? {
		label: "Detached",
		labelKey: "badge.object.detached.label",
		title: `Detached from Jira object ${r}. Syncs skip this object.`,
		icon: "unlink"
	} : {
		label: "Jira",
		labelKey: "badge.object.linked.label",
		title: `Linked to Jira object ${r}.`,
		icon: "link"
	};
}
function Ut(e) {
	return !e?.linked || e.effective_direction !== "pull" ? null : {
		label: "Pull only",
		labelKey: "badge.attribute.pull_only.label",
		title: "Changes only through a Jira pull. Detach the object to edit it here.",
		titleKey: "badge.attribute.pull_only.title"
	};
}
// ../plugins/jira/frontend/JiraBadges.jsx
async function Wt(e, t) {
	let n = [];
	for (let r of Vt(t)) {
		let t = S({ ids: r }), i = await _.get(`plugins/jira/links/${e}?${t}`);
		n.push(...i.data?.items || []);
	}
	return n;
}
async function Gt({ ids: e }) {
	let t = await Wt("object", e), n = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = Ht(e);
		t && n.set(e.id, [t]);
	}
	return n;
}
async function Kt({ ids: e, context: t }) {
	let n = t?.objectId;
	if (!n) return /* @__PURE__ */ new Map();
	let r = (await Wt("object", [n])).find((e) => e.id === n);
	if (!r?.linked || r.is_detached) return /* @__PURE__ */ new Map();
	let i = await Wt("attribute", e), a = /* @__PURE__ */ new Map();
	for (let e of i) {
		let t = Ut(e);
		t && a.set(e.id, [t]);
	}
	return a;
}
// ../plugins/jira/frontend/index.jsx
var qt = {
	translations: {
		en: {
			"task.source": "Source",
			"task.source_placeholder": "Select a Jira source…",
			"task.service_account": "Service account",
			"task.service_account_placeholder": "Select a service account…",
			"task.schema": "Schema",
			"task.schema_placeholder": "Select a schema…",
			"task.target": "Target",
			"task.target_placeholder": "Select a Target…",
			"task.jira_schema": "Jira schema",
			"task.jira_schema_all": "All linked Jira schemas in this Source",
			"task.connection_missing": "This Source has no Jira plugin connection. Configure it under Sources before starting a pull.",
			"task.connection_check_failed": "The Jira plugin connection could not be verified. Pull stays blocked until the connection can be checked.",
			"task.core_target_linked": "Core target — linked: {{schema}}",
			"task.core_target_new": "Core target — a new schema will be created.",
			"task.core_targets_all": "Core targets — linked: {{schemas}}",
			"task.core_target_none": "No linked Core schema. Select a Jira schema to create a new Core schema.",
			"task.jira_schema_help": "Pick one schema to pull only that schema.",
			"task.jira_schema_loading": "Loading Jira schemas…",
			"task.jira_schema_load_failed": "Couldn't load the Jira schemas: {{message}}. The pull can still run for all schemas.",
			"task.include_comments": "Include comments and attachments",
			"task.include_comments_help": "Also imports Jira comments and attachments. The pull takes longer because each object needs extra Jira requests.",
			"task.destination": "Destination Jira schema",
			"task.destination_placeholder": "Select a destination…",
			"task.destination_load_failed": "Couldn't load the Jira schemas for this Target: {{message}}. Check the service account, then choose the Target again.",
			"task.precheck_checking": "Checking whether the destination is empty…",
			"task.precheck_empty": "The destination is empty. Ready to export.",
			"task.precheck_not_empty_one": "The destination already has {{count}} object type. Export needs an empty Jira schema, so pick an empty one or push instead.",
			"task.precheck_not_empty_other": "The destination already has {{count}} object types. Export needs an empty Jira schema, so pick an empty one or push instead.",
			"task.precheck_failed": "Couldn't check the destination: {{message}}. Export stays blocked until the check succeeds.",
			"task.precheck_retry": "Check again",
			"task.no_sources": "There are no Jira sources yet. Add one under Sources.",
			"task.no_targets": "There are no Jira targets yet. Add one under Targets.",
			"task.no_service_accounts": "This {{kind}} has no eligible service account yet. Add one under Service accounts.",
			"task.action_open_sources": "Open Sources",
			"task.action_open_targets": "Open Targets",
			"task.action_open_service_accounts": "Open service accounts",
			"connector.strategy_label": "Default conflict handling",
			"connector.strategy_manual": "Review manually",
			"connector.strategy_prefer_local": "Prefer IndraMesh values",
			"connector.strategy_prefer_remote": "Prefer Jira values",
			"connector.role_help_source": "Used when pulling from Jira.",
			"connector.role_help_target": "Used when pushing to Jira.",
			"connector.scope_help": "Applies to conflicts found from now on. Conflicts that are already open keep their state.",
			"connector.stale_state": "The address changed after this connection was bound, so Jira synchronisation is locked for this record. If the Jira server moved, enter the service account's token for the new address, select the account below and re-bind the connection.",
			"connector.url_changed_warning": "You changed the address. Saving it locks Jira synchronisation for this record until you re-bind the connection, and the service accounts' tokens must be entered again for the new address.",
			"connector.rebind_button": "Re-bind connection",
			"connector.rebind_confirm": "Re-bind this Jira connection to {{url}}? If it already links schemas, IndraMesh first checks with the selected service account that this address serves the same Jira schemas and object types. The re-bind is logged.",
			"connector.rebind_ok": "Connection re-bound to the current address. Jira synchronisation works again.",
			"connector.rebind_mismatch": "Not re-bound: this address does not serve the linked Jira schemas and object types, so it is a different Jira instance. The links were left as they are.",
			"connector.rebind_auth": "Not re-bound: Jira rejected the service account's credentials at the new address. Enter its token for this address under Service accounts, then try again.",
			"connector.rebind_permission": "Not re-bound: the service account can't read the linked Assets schemas at the new address. Grant it Assets access in Jira, then try again.",
			"connector.rebind_network": "Not re-bound: Jira didn't respond at the new address. Check the address and that Jira is reachable from IndraMesh.",
			"connector.rebind_needs_account": "Select a service account first: it checks that the new address serves the same Jira schemas.",
			"connector.rebind_account_unavailable": "The selected service account has no token for this address. Enter it under Service accounts, then try again.",
			"connector.rebind_error": "The connection could not be re-bound. Try again.",
			"connector.load_failed": "Couldn't load the Jira connection settings. Reopen the dialog to try again.",
			"connector.bind_invalid_url": "The {{kind}} needs a valid http(s) address before the Jira connection can be saved.",
			"connector.bind_not_jira": "This {{kind}} is no longer a Jira {{kind}}, so no Jira connection can be saved.",
			"connector.bind_failed": "The Jira connection could not be saved. Check the address and try again.",
			"connector.account_help": "Saved with the connector settings and preselected for the connection test and Jira tasks.",
			"connector.test_button": "Test connection",
			"connector.create_account_button": "Create service account",
			"connector.tested_url_hint": "Tests the saved address {{url}}.",
			"connector.unsaved_url_hint": "Save first to test the address you just entered.",
			"connector.new_record_test_disabled": "Save this {{kind}} first. The connection test is available afterwards: assign a service account to this {{kind}} and test here.",
			"connector.no_account_test_disabled": "Add a service account for this {{kind}} to test the connection.",
			"connector.manage_link": "Manage service accounts",
			"connector.result_ok": "Connected. Jira accepted the service account.",
			"connector.result_auth": "Jira rejected the service account's credentials. Update its token under Service accounts, then test again.",
			"connector.result_permission": "Jira accepted the sign-in but the account can't read Assets schemas. Grant it Assets access in Jira, then test again.",
			"connector.result_network": "Jira didn't respond at {{url}}. Check the address and that Jira is reachable from IndraMesh.",
			"connector.result_not_found": "Jira has no schema with this ID. Check the schema, then test again.",
			"connector.result_error": "The connection test failed. Check the address and service account, then test again.",
			"connector.result_internal_address": "This address is in an internal network, so IndraMesh does not send the token there. A superuser can allow it with \"Allow an internal address\" in this form, then test again.",
			"section.schema.title": "Jira sync",
			"section.schema.tab": "Jira Sync",
			"section.heading_link_direction": "Link and direction",
			"section.heading_status": "Status",
			"section.heading_attributes": "Attributes",
			"section.schema_id_label": "Jira schema",
			"section.object_type_id_label": "Jira object type ID",
			"section.object_label": "Jira object",
			"section.object_id_hint": "ID {{id}}",
			"section.object_id_label": "Jira object ID",
			"section.sync_label": "Sync",
			"section.attribute_jira_id": "Jira ID",
			"section.attribute_name": "Attribute",
			"section.sync_direction_column": "Sync direction",
			"section.effective_direction_column": "Effective direction",
			"section.not_in_jira": "Not in Jira",
			"section.unlinked_schema": "This schema isn't linked to Jira. Run a Jira pull for its Source to link it.",
			"section.unlinked_object_type": "This object type isn't linked to Jira.",
			"section.unlinked_object": "This object isn't linked to Jira.",
			"section.stale": "Out of date: the Source now points to a different Jira address. Run a pull to relink this schema.",
			"section.last_pull": "Last pull",
			"section.last_push": "Last push",
			"section.run_completed": "Completed {{date}}",
			"section.run_failed": "Failed {{date}}",
			"section.run_cancelled": "Cancelled {{date}}",
			"section.run_running": "Running since {{date}}",
			"section.run_queued": "Queued",
			"section.never_pulled": "Never pulled",
			"section.never_pushed": "Never pushed",
			"section.unfinished_pulls": "Unfinished pulls",
			"section.unfinished_none": "None",
			"section.unfinished_one": "{{count}} object type resumes on the next pull",
			"section.unfinished_other": "{{count}} object types resume on the next pull",
			"section.open_conflicts": "Open conflicts",
			"section.conflicts_none": "None",
			"section.conflicts_summary": "{{pull}} from pulls, {{push}} from pushes",
			"section.review_conflicts": "Review conflicts",
			"section.loading": "Loading Jira details…",
			"section.load_error": "Couldn't load the Jira details: {{message}}.",
			"section.retry": "Try again",
			"section.object_syncing": "Syncing with Jira",
			"section.object_detached": "Detached from Jira",
			"section.object_lock_hint": "Values of pull-only attributes are locked here and change only through a Jira pull. Detach the object to edit them.",
			"section.detach_button": "Detach from Jira",
			"section.reattach_button": "Reattach to Jira",
			"section.detach_confirm": "Detach “{{name}}” from Jira? Its values stay as they are and become editable here. Pulls and pushes skip this object until you reattach it.",
			"section.reattach_confirm": "Reattach “{{name}}” to Jira? Pull-only values lock again, and the next pull replaces them with the values from Jira.",
			"section.detach_toast": "Detached “{{name}}” from Jira.",
			"section.reattach_toast": "Reattached “{{name}}” to Jira.",
			"section.detach_error": "Couldn't detach “{{name}}”: {{message}}.",
			"section.reattach_error": "Couldn't reattach “{{name}}”: {{message}}.",
			"section.detach_stale": "This object's Jira link is out of date. Run a pull for its Source, then try again.",
			"direction.label": "Sync direction",
			"direction.inherit": "Inherit",
			"direction.default_both": "Default (both directions)",
			"direction.both": "Both directions",
			"direction.pull": "Pull from Jira only",
			"direction.push": "Push to Jira only",
			"direction.none": "Don't sync",
			"direction.effective": "Effective: {{direction}}.",
			"direction.origin_attribute": "Set here.",
			"direction.origin_object_type": "Inherited from the object type.",
			"direction.origin_schema": "Inherited from the schema.",
			"direction.origin_default": "Default because no level sets a direction.",
			"direction.lock_hint": "Locked in IndraMesh: values change only through a Jira pull.",
			"direction.saving": "Saving…",
			"direction.saved": "Saved",
			"direction.save_error": "Couldn't save the direction: {{message}}. The previous setting still applies.",
			"link.open_in_jira": "Open {{id}} in Jira (opens in a new tab)",
			"badge.media.label": "Jira",
			"badge.media.title": "Imported from Jira. Read-only here.",
			"badge.object.linked.label": "Jira",
			"badge.object.detached.label": "Detached",
			"badge.attribute.pull_only.label": "Pull only",
			"badge.attribute.pull_only.title": "Changes only through a Jira pull. Detach the object to edit it here.",
			"conflicts.nav.label": "Jira conflicts",
			"conflicts.nav.badge_one": "{{count}} open Jira conflict",
			"conflicts.nav.badge_other": "{{count}} open Jira conflicts",
			"conflicts.nav.badge_overflow": "More than 99 open Jira conflicts",
			"conflicts.page.title": "Jira conflicts",
			"conflicts.page.description": "Values that changed in both IndraMesh and Jira since the last sync. Compare both sides, then choose which values to keep.",
			"conflicts.page.empty_title": "No open Jira conflicts",
			"conflicts.page.empty_body": "When a value changes in both IndraMesh and Jira between syncs, the conflict appears here for you to decide.",
			"conflicts.page.no_results_title": "No conflicts match these filters",
			"conflicts.page.no_results_body": "Change the schema, direction or status filter to see other conflicts.",
			"conflicts.page.load_error_title": "Couldn't load Jira conflicts",
			"conflicts.page.load_error": "Couldn't load Jira conflicts: {{message}}. Reload the page to try again.",
			"conflicts.page.no_access_title": "You don't have access to Jira conflicts",
			"conflicts.page.no_access": "Ask an administrator for the Conflicts read permission.",
			"conflicts.filter.schema": "Schema",
			"conflicts.filter.schema_all": "All schemas",
			"conflicts.filter.direction": "Found during",
			"conflicts.filter.direction_all": "Pulls and pushes",
			"conflicts.filter.direction_pull": "Pulls",
			"conflicts.filter.direction_push": "Pushes",
			"conflicts.filter.status": "Status",
			"conflicts.column.object": "Object",
			"conflicts.column.attribute": "Attribute",
			"conflicts.column.schema": "Schema",
			"conflicts.column.direction": "Found during",
			"conflicts.column.changed": "Last changed",
			"conflicts.column.status": "Status",
			"conflicts.column.actions": "Actions",
			"conflicts.direction.pull": "Pull",
			"conflicts.direction.push": "Push",
			"conflicts.status.pending": "Open",
			"conflicts.status.resolved_keep_local": "Kept IndraMesh values",
			"conflicts.status.resolved_keep_remote": "Kept Jira values",
			"conflicts.status.resolved_auto": "Resolved automatically",
			"conflicts.row.review": "Review",
			"conflicts.row.details": "Details",
			"conflicts.row.review_aria": "Review conflict for {{attribute}} on “{{object}}”",
			"conflicts.row.details_aria": "Show details for {{attribute}} on “{{object}}”",
			"conflicts.detail.summary_one": "{{count}} value differs between IndraMesh and Jira.",
			"conflicts.detail.summary_other": "{{count}} values differ between IndraMesh and Jira.",
			"conflicts.detail.summary_plain": "IndraMesh and Jira have different values.",
			"conflicts.detail.left": "In IndraMesh ({{count}})",
			"conflicts.detail.right": "In Jira ({{count}})",
			"conflicts.item.not_in_jira": "Not in Jira",
			"conflicts.item.not_in_indramesh": "Not in IndraMesh",
			"conflicts.no_value": "No value",
			"conflicts.value.yes": "Yes",
			"conflicts.value.no": "No",
			"conflicts.reference_fallback": "Jira object {{id}}",
			"conflicts.account.label": "Service account",
			"conflicts.account.placeholder": "Select a service account…",
			"conflicts.account.help": "Used to write the kept values.",
			"conflicts.account.none_help": "This conflict has no eligible service account yet. Add one under Service accounts.",
			"conflicts.account.manage": "Manage service accounts",
			"conflicts.action.keep_local": "Keep IndraMesh values",
			"conflicts.action.keep_remote": "Keep Jira values",
			"conflicts.action.consequence": "Keep IndraMesh values writes these values to Jira. Keep Jira values replaces them in IndraMesh.",
			"conflicts.resolved.keep_local": "Kept IndraMesh values on {{date}}.",
			"conflicts.resolved.keep_remote": "Kept Jira values on {{date}}.",
			"conflicts.resolved.auto": "Resolved automatically on {{date}}.",
			"conflicts.toast.keep_local": "Kept IndraMesh values for {{attribute}} on “{{object}}”.",
			"conflicts.toast.keep_remote": "Kept Jira values for {{attribute}} on “{{object}}”.",
			"conflicts.error.stale_version": "Someone else changed this conflict. The list is refreshed, so review it again.",
			"conflicts.error.no_link": "This object isn't linked to Jira anymore, or its link is out of date. Run a pull for its Source, then review the conflict again.",
			"conflicts.error.direction": "This attribute no longer syncs both ways, so the conflict can't be resolved here. Set its direction to Both directions first.",
			"conflicts.error.jira": "Jira didn't accept the change: {{message}}. The conflict stays open.",
			"conflicts.error.generic": "The conflict could not be resolved: {{message}}.",
			"conflicts.load_more": "Load more conflicts",
			"task.target_schema": "Core schema",
			"task.target_schema_help": "Pull into an existing empty schema of this Source to keep its name and key prefix, or create a new schema named after the Jira schema.",
			"task.target_schema_new": "Create a new schema",
			"task.core_target_adopt": "Core target — the existing schema {{schema}} will be linked.",
			"task.target_schema_none": "This Source has no empty schema to pull into. To choose the name and key prefix yourself, create an empty schema for this Source first.",
			"section.link_requires_empty": "Only an empty schema (without object types) can be linked to an existing Jira schema here.",
			"section.link_toast": "Linked to Jira. The next pull for this Source fills this schema.",
			"section.link_error": "Couldn't link this schema: {{message}}.",
			"section.link_help": "Link this empty schema to a Jira schema. Nothing is imported yet: the next pull for this Source fills it and keeps this name and key prefix.",
			"section.link_jira_placeholder": "Select a Jira schema…",
			"section.link_load_failed": "Couldn't load the Jira schemas: {{message}}.",
			"section.link_button": "Link to Jira schema"
		},
		de: {
			"task.source": "Quelle",
			"task.source_placeholder": "Jira-Quelle auswählen…",
			"task.service_account": "Service-Account",
			"task.service_account_placeholder": "Service-Account auswählen…",
			"task.schema": "Schema",
			"task.schema_placeholder": "Schema auswählen…",
			"task.target": "Ziel",
			"task.target_placeholder": "Ziel auswählen…",
			"task.jira_schema": "Jira-Schema",
			"task.jira_schema_all": "Alle verknüpften Jira-Schemas in dieser Quelle",
			"task.connection_missing": "Diese Quelle hat keine Jira-Plugin-Verbindung. Richte sie unter Quellen ein, bevor du einen Pull startest.",
			"task.connection_check_failed": "Die Jira-Plugin-Verbindung konnte nicht geprüft werden. Der Pull bleibt bis zur erfolgreichen Prüfung gesperrt.",
			"task.core_target_linked": "Core-Ziel — verknüpft: {{schema}}",
			"task.core_target_new": "Core-Ziel — ein neues Schema wird angelegt.",
			"task.core_targets_all": "Core-Ziele — verknüpft: {{schemas}}",
			"task.core_target_none": "Kein verknüpftes Core-Schema. Wähle ein Jira-Schema, um ein neues Core-Schema anzulegen.",
			"task.jira_schema_help": "Wähle ein Schema, um nur dieses zu pullen.",
			"task.jira_schema_loading": "Jira-Schemas werden geladen…",
			"task.jira_schema_load_failed": "Jira-Schemas konnten nicht geladen werden: {{message}}. Der Pull kann trotzdem für alle Schemas laufen.",
			"task.include_comments": "Kommentare und Anhänge mitnehmen",
			"task.include_comments_help": "Importiert auch Jira-Kommentare und -Anhänge. Der Pull dauert länger, weil jedes Objekt zusätzliche Jira-Anfragen braucht.",
			"task.destination": "Ziel-Jira-Schema",
			"task.destination_placeholder": "Ziel auswählen…",
			"task.destination_load_failed": "Jira-Schemas für dieses Ziel konnten nicht geladen werden: {{message}}. Prüfe den Service-Account und wähle das Ziel erneut.",
			"task.precheck_checking": "Es wird geprüft, ob das Ziel leer ist…",
			"task.precheck_empty": "Das Ziel ist leer. Bereit für den Export.",
			"task.precheck_not_empty_one": "Das Ziel enthält bereits {{count}} Objekttyp. Ein Export braucht ein leeres Jira-Schema – wähle ein leeres oder nutze den Push.",
			"task.precheck_not_empty_other": "Das Ziel enthält bereits {{count}} Objekttypen. Ein Export braucht ein leeres Jira-Schema – wähle ein leeres oder nutze den Push.",
			"task.precheck_failed": "Das Ziel konnte nicht geprüft werden: {{message}}. Der Export bleibt gesperrt, bis die Prüfung gelingt.",
			"task.precheck_retry": "Erneut prüfen",
			"task.no_sources": "Es gibt noch keine Jira-Quellen. Lege eine unter Quellen an.",
			"task.no_targets": "Es gibt noch keine Jira-Ziele. Lege eines unter Ziele an.",
			"task.no_service_accounts": "Diese {{kind}} hat noch keinen verwendbaren Service-Account. Lege einen unter Service-Accounts an.",
			"task.action_open_sources": "Quellen öffnen",
			"task.action_open_targets": "Ziele öffnen",
			"task.action_open_service_accounts": "Service-Accounts öffnen",
			"connector.strategy_label": "Standard-Konfliktbehandlung",
			"connector.strategy_manual": "Manuell prüfen",
			"connector.strategy_prefer_local": "IndraMesh bevorzugen",
			"connector.strategy_prefer_remote": "Jira bevorzugen",
			"connector.role_help_source": "Gilt beim Pull aus Jira.",
			"connector.role_help_target": "Gilt beim Push nach Jira.",
			"connector.scope_help": "Gilt für ab jetzt erkannte Konflikte. Bereits offene Konflikte bleiben unverändert.",
			"connector.stale_state": "Die Adresse wurde nach dem Binden geändert; die Jira-Synchronisation ist für diesen Datensatz gesperrt. Ist der Jira-Server umgezogen, trage das Token des Service Accounts für die neue Adresse ein, wähle den Account unten aus und binde die Verbindung neu.",
			"connector.url_changed_warning": "Du hast die Adresse geändert. Beim Speichern wird die Jira-Synchronisation für diesen Datensatz gesperrt, bis du die Verbindung neu bindest, und die Tokens der Service Accounts müssen für die neue Adresse neu eingetragen werden.",
			"connector.rebind_button": "Verbindung neu binden",
			"connector.rebind_confirm": "Diese Jira-Verbindung an {{url}} neu binden? Verknüpft sie schon Schemas, prüft IndraMesh zuerst mit dem ausgewählten Service Account, dass diese Adresse dieselben Jira-Schemas und Objekttypen liefert. Das Neu-Binden wird protokolliert.",
			"connector.rebind_ok": "Verbindung an die aktuelle Adresse neu gebunden. Die Jira-Synchronisation funktioniert wieder.",
			"connector.rebind_mismatch": "Nicht neu gebunden: Diese Adresse liefert die verknüpften Jira-Schemas und Objekttypen nicht, es ist also eine andere Jira-Instanz. Die Verknüpfungen bleiben unverändert.",
			"connector.rebind_auth": "Nicht neu gebunden: Jira hat die Zugangsdaten des Service Accounts an der neuen Adresse abgelehnt. Trage sein Token für diese Adresse unter Service Accounts ein und versuche es erneut.",
			"connector.rebind_permission": "Nicht neu gebunden: Der Service Account kann die verknüpften Assets-Schemas an der neuen Adresse nicht lesen. Gib ihm in Jira Zugriff auf Assets und versuche es erneut.",
			"connector.rebind_network": "Nicht neu gebunden: Jira hat an der neuen Adresse nicht geantwortet. Prüfe die Adresse und ob Jira von IndraMesh aus erreichbar ist.",
			"connector.rebind_needs_account": "Wähle zuerst einen Service Account aus: Er prüft, dass die neue Adresse dieselben Jira-Schemas liefert.",
			"connector.rebind_account_unavailable": "Der ausgewählte Service Account hat kein Token für diese Adresse. Trage es unter Service Accounts ein und versuche es erneut.",
			"connector.rebind_error": "Die Verbindung konnte nicht neu gebunden werden. Versuche es erneut.",
			"connector.load_failed": "Die Jira-Verbindungseinstellungen konnten nicht geladen werden. Öffne den Dialog erneut, um es noch einmal zu versuchen.",
			"connector.bind_invalid_url": "Für {{kind}} ist eine gültige http(s)-Adresse nötig, bevor die Jira-Verbindung gespeichert werden kann.",
			"connector.bind_not_jira": "{{kind}} wird nicht mehr als Jira-{{kind}} erkannt. Es kann keine Jira-Verbindung gespeichert werden.",
			"connector.bind_failed": "Die Jira-Verbindung konnte nicht gespeichert werden. Prüfe die Adresse und versuche es erneut.",
			"connector.account_help": "Wird mit den Connector-Einstellungen gespeichert und für den Verbindungstest und Jira-Tasks vorausgewählt.",
			"connector.test_button": "Verbindung testen",
			"connector.create_account_button": "Service Account anlegen",
			"connector.tested_url_hint": "Testet die gespeicherte Adresse {{url}}.",
			"connector.unsaved_url_hint": "Speichere zuerst, um die eben eingegebene Adresse zu testen.",
			"connector.new_record_test_disabled": "Speichere diese(n) {{kind}} zuerst. Danach ist der Verbindungstest verfügbar: Ordne der/dem {{kind}} einen Service-Account zu und teste hier.",
			"connector.no_account_test_disabled": "Lege einen Service-Account für diese(n) {{kind}} an, um die Verbindung zu testen.",
			"connector.manage_link": "Service-Accounts verwalten",
			"connector.result_ok": "Verbunden. Jira hat den Service-Account akzeptiert.",
			"connector.result_auth": "Jira hat die Zugangsdaten abgelehnt. Aktualisiere das Token unter Service-Accounts und teste erneut.",
			"connector.result_permission": "Die Anmeldung klappt, aber der Account darf keine Assets-Schemas lesen. Gib ihm in Jira Assets-Zugriff und teste erneut.",
			"connector.result_network": "Jira antwortet unter {{url}} nicht. Prüfe die Adresse und ob Jira von IndraMesh aus erreichbar ist.",
			"connector.result_not_found": "In Jira gibt es kein Schema mit dieser ID. Prüfe das Schema und teste erneut.",
			"connector.result_error": "Der Verbindungstest ist fehlgeschlagen. Prüfe Adresse und Service-Account und teste erneut.",
			"connector.result_internal_address": "Diese Adresse liegt in einem internen Netz, deshalb sendet IndraMesh das Token nicht dorthin. Ein Superuser kann sie in diesem Formular mit „Interne Adresse erlauben“ freigeben. Testen Sie danach erneut.",
			"section.schema.title": "Jira-Sync",
			"section.schema.tab": "Jira Sync",
			"section.heading_link_direction": "Verknüpfung und Richtung",
			"section.heading_status": "Status",
			"section.heading_attributes": "Attribute",
			"section.schema_id_label": "Jira-Schema",
			"section.object_type_id_label": "Jira-ObjectType-ID",
			"section.object_label": "Jira-Objekt",
			"section.object_id_hint": "ID {{id}}",
			"section.object_id_label": "Jira-Objekt-ID",
			"section.sync_label": "Synchronisation",
			"section.attribute_jira_id": "Jira-ID",
			"section.attribute_name": "Attribut",
			"section.sync_direction_column": "Sync-Richtung",
			"section.effective_direction_column": "Effektive Richtung",
			"section.not_in_jira": "Nicht in Jira",
			"section.unlinked_schema": "Dieses Schema ist nicht mit Jira verknüpft. Starte einen Jira-Pull für seine Source, um es zu verknüpfen.",
			"section.unlinked_object_type": "Dieser ObjectType ist nicht mit Jira verknüpft.",
			"section.unlinked_object": "Dieses Objekt ist nicht mit Jira verknüpft.",
			"section.stale": "Veraltet: Die Source zeigt jetzt auf eine andere Jira-Adresse. Starte einen Pull, um dieses Schema neu zu verknüpfen.",
			"section.last_pull": "Letzter Pull",
			"section.last_push": "Letzter Push",
			"section.run_completed": "Abgeschlossen {{date}}",
			"section.run_failed": "Fehlgeschlagen {{date}}",
			"section.run_cancelled": "Abgebrochen {{date}}",
			"section.run_running": "Läuft seit {{date}}",
			"section.run_queued": "In Warteschlange",
			"section.never_pulled": "Noch nie gepullt",
			"section.never_pushed": "Noch nie gepusht",
			"section.unfinished_pulls": "Unvollendete Pulls",
			"section.unfinished_none": "Keine",
			"section.unfinished_one": "{{count}} ObjectType wird beim nächsten Pull fortgesetzt",
			"section.unfinished_other": "{{count}} ObjectTypes werden beim nächsten Pull fortgesetzt",
			"section.open_conflicts": "Offene Konflikte",
			"section.conflicts_none": "Keine",
			"section.conflicts_summary": "{{pull}} aus Pulls, {{push}} aus Pushes",
			"section.review_conflicts": "Konflikte prüfen",
			"section.loading": "Jira-Details werden geladen…",
			"section.load_error": "Die Jira-Details konnten nicht geladen werden: {{message}}.",
			"section.retry": "Erneut versuchen",
			"section.object_syncing": "Mit Jira synchronisiert",
			"section.object_detached": "Von Jira gelöst",
			"section.object_lock_hint": "Werte von Nur-Pull-Attributen sind hier gesperrt und ändern sich nur durch einen Jira-Pull. Löse das Objekt, um sie zu bearbeiten.",
			"section.detach_button": "Von Jira lösen",
			"section.reattach_button": "Wieder an Jira anbinden",
			"section.detach_confirm": "„{{name}}“ von Jira lösen? Die Werte bleiben erhalten und sind hier bearbeitbar. Pulls und Pushes überspringen dieses Objekt, bis du es wieder anbindest.",
			"section.reattach_confirm": "„{{name}}“ wieder an Jira anbinden? Nur-Pull-Werte werden wieder gesperrt und beim nächsten Pull durch die Werte aus Jira ersetzt.",
			"section.detach_toast": "„{{name}}“ von Jira gelöst.",
			"section.reattach_toast": "„{{name}}“ wieder an Jira angebunden.",
			"section.detach_error": "„{{name}}“ konnte nicht von Jira gelöst werden: {{message}}.",
			"section.reattach_error": "„{{name}}“ konnte nicht wieder an Jira angebunden werden: {{message}}.",
			"section.detach_stale": "Die Jira-Verknüpfung dieses Objekts ist veraltet. Starte einen Pull für seine Source und versuche es erneut.",
			"direction.label": "Sync-Richtung",
			"direction.inherit": "Erben",
			"direction.default_both": "Standard (beide Richtungen)",
			"direction.both": "Beide Richtungen",
			"direction.pull": "Nur aus Jira übernehmen",
			"direction.push": "Nur nach Jira übertragen",
			"direction.none": "Nicht synchronisieren",
			"direction.effective": "Effektiv: {{direction}}.",
			"direction.origin_attribute": "Hier festgelegt.",
			"direction.origin_object_type": "Vom ObjectType geerbt.",
			"direction.origin_schema": "Vom Schema geerbt.",
			"direction.origin_default": "Standard, weil keine Ebene eine Richtung festlegt.",
			"direction.lock_hint": "In IndraMesh gesperrt: Werte ändern sich nur durch einen Jira-Pull.",
			"direction.saving": "Wird gespeichert…",
			"direction.saved": "Gespeichert",
			"direction.save_error": "Die Richtung konnte nicht gespeichert werden: {{message}}. Die vorherige Einstellung gilt weiter.",
			"link.open_in_jira": "{{id}} in Jira öffnen (öffnet in neuem Tab)",
			"badge.media.label": "Jira",
			"badge.media.title": "Aus Jira importiert. Hier schreibgeschützt.",
			"badge.object.linked.label": "Jira",
			"badge.object.detached.label": "Gelöst",
			"badge.attribute.pull_only.label": "Nur Pull",
			"badge.attribute.pull_only.title": "Ändert sich nur durch einen Jira-Pull. Löse das Objekt, um den Wert hier zu bearbeiten.",
			"conflicts.nav.label": "Jira-Konflikte",
			"conflicts.nav.badge_one": "{{count}} offener Jira-Konflikt",
			"conflicts.nav.badge_other": "{{count}} offene Jira-Konflikte",
			"conflicts.nav.badge_overflow": "Mehr als 99 offene Jira-Konflikte",
			"conflicts.page.title": "Jira-Konflikte",
			"conflicts.page.description": "Werte, die sich seit dem letzten Sync sowohl in IndraMesh als auch in Jira geändert haben. Vergleich beide Seiten und wähle dann, welche Werte erhalten bleiben.",
			"conflicts.page.empty_title": "Keine offenen Jira-Konflikte",
			"conflicts.page.empty_body": "Ändert sich ein Wert zwischen zwei Syncs sowohl in IndraMesh als auch in Jira, erscheint der Konflikt hier zur Entscheidung.",
			"conflicts.page.no_results_title": "Keine Konflikte passen zu diesen Filtern",
			"conflicts.page.no_results_body": "Ändere den Schema-, Richtungs- oder Statusfilter, um andere Konflikte zu sehen.",
			"conflicts.page.load_error_title": "Jira-Konflikte konnten nicht geladen werden",
			"conflicts.page.load_error": "Jira-Konflikte konnten nicht geladen werden: {{message}}. Lade die Seite neu, um es erneut zu versuchen.",
			"conflicts.page.no_access_title": "Du hast keinen Zugriff auf Jira-Konflikte",
			"conflicts.page.no_access": "Bitte einen Administrator um die Leseberechtigung für Konflikte.",
			"conflicts.filter.schema": "Schema",
			"conflicts.filter.schema_all": "Alle Schemas",
			"conflicts.filter.direction": "Erkannt bei",
			"conflicts.filter.direction_all": "Pulls und Pushes",
			"conflicts.filter.direction_pull": "Pulls",
			"conflicts.filter.direction_push": "Pushes",
			"conflicts.filter.status": "Status",
			"conflicts.column.object": "Objekt",
			"conflicts.column.attribute": "Attribut",
			"conflicts.column.schema": "Schema",
			"conflicts.column.direction": "Erkannt bei",
			"conflicts.column.changed": "Zuletzt geändert",
			"conflicts.column.status": "Status",
			"conflicts.column.actions": "Aktionen",
			"conflicts.direction.pull": "Pull",
			"conflicts.direction.push": "Push",
			"conflicts.status.pending": "Offen",
			"conflicts.status.resolved_keep_local": "IndraMesh-Werte behalten",
			"conflicts.status.resolved_keep_remote": "Jira-Werte behalten",
			"conflicts.status.resolved_auto": "Automatisch aufgelöst",
			"conflicts.row.review": "Prüfen",
			"conflicts.row.details": "Details",
			"conflicts.row.review_aria": "Konflikt für {{attribute}} an „{{object}}“ prüfen",
			"conflicts.row.details_aria": "Details für {{attribute}} an „{{object}}“ anzeigen",
			"conflicts.detail.summary_one": "{{count}} Wert unterscheidet sich zwischen IndraMesh und Jira.",
			"conflicts.detail.summary_other": "{{count}} Werte unterscheiden sich zwischen IndraMesh und Jira.",
			"conflicts.detail.summary_plain": "IndraMesh und Jira haben unterschiedliche Werte.",
			"conflicts.detail.left": "In IndraMesh ({{count}})",
			"conflicts.detail.right": "In Jira ({{count}})",
			"conflicts.item.not_in_jira": "Nicht in Jira",
			"conflicts.item.not_in_indramesh": "Nicht in IndraMesh",
			"conflicts.no_value": "Kein Wert",
			"conflicts.value.yes": "Ja",
			"conflicts.value.no": "Nein",
			"conflicts.reference_fallback": "Jira-Objekt {{id}}",
			"conflicts.account.label": "Service-Account",
			"conflicts.account.placeholder": "Service-Account auswählen…",
			"conflicts.account.help": "Wird verwendet, um die behaltenen Werte zu schreiben.",
			"conflicts.account.none_help": "Für diesen Konflikt gibt es noch keinen passenden Service-Account. Lege unter Service-Accounts einen an.",
			"conflicts.account.manage": "Service-Accounts verwalten",
			"conflicts.action.keep_local": "IndraMesh-Werte behalten",
			"conflicts.action.keep_remote": "Jira-Werte behalten",
			"conflicts.action.consequence": "„IndraMesh-Werte behalten“ schreibt diese Werte nach Jira. „Jira-Werte behalten“ ersetzt sie in IndraMesh.",
			"conflicts.resolved.keep_local": "IndraMesh-Werte am {{date}} behalten.",
			"conflicts.resolved.keep_remote": "Jira-Werte am {{date}} behalten.",
			"conflicts.resolved.auto": "Am {{date}} automatisch aufgelöst.",
			"conflicts.toast.keep_local": "IndraMesh-Werte für {{attribute}} an „{{object}}“ behalten.",
			"conflicts.toast.keep_remote": "Jira-Werte für {{attribute}} an „{{object}}“ behalten.",
			"conflicts.error.stale_version": "Jemand anderes hat diesen Konflikt geändert. Die Liste wird aktualisiert, prüfe ihn erneut.",
			"conflicts.error.no_link": "Dieses Objekt ist nicht mehr mit Jira verknüpft oder die Verknüpfung ist veraltet. Führe einen Pull für die Source aus und prüfe den Konflikt erneut.",
			"conflicts.error.direction": "Dieses Attribut synchronisiert nicht mehr in beide Richtungen, daher kann der Konflikt hier nicht aufgelöst werden. Stelle seine Richtung zuerst auf Beide Richtungen.",
			"conflicts.error.jira": "Jira hat die Änderung nicht akzeptiert: {{message}}. Der Konflikt bleibt offen.",
			"conflicts.error.generic": "Der Konflikt konnte nicht aufgelöst werden: {{message}}.",
			"conflicts.load_more": "Weitere Konflikte laden",
			"task.target_schema": "Core-Schema",
			"task.target_schema_help": "In ein bestehendes leeres Schema dieser Source pullen, um dessen Namen und Key-Präfix zu behalten, oder ein neues Schema mit dem Namen des Jira-Schemas anlegen.",
			"task.target_schema_new": "Neues Schema anlegen",
			"task.core_target_adopt": "Core-Ziel — das bestehende Schema {{schema}} wird verknüpft.",
			"task.target_schema_none": "Diese Source hat kein leeres Schema, in das gepullt werden kann. Um Name und Key-Präfix selbst festzulegen, lege zuerst ein leeres Schema für diese Source an.",
			"section.link_requires_empty": "Nur ein leeres Schema (ohne Objekttypen) kann hier mit einem bestehenden Jira-Schema verknüpft werden.",
			"section.link_toast": "Mit Jira verknüpft. Der nächste Pull dieser Source füllt dieses Schema.",
			"section.link_error": "Das Schema konnte nicht verknüpft werden: {{message}}.",
			"section.link_help": "Verknüpfe dieses leere Schema mit einem Jira-Schema. Es wird noch nichts importiert: Der nächste Pull dieser Source füllt es und behält Name und Key-Präfix.",
			"section.link_jira_placeholder": "Jira-Schema auswählen…",
			"section.link_load_failed": "Die Jira-Schemas konnten nicht geladen werden: {{message}}.",
			"section.link_button": "Mit Jira-Schema verknüpfen"
		},
		es: {
			"task.source": "Fuente",
			"task.source_placeholder": "Seleccione una fuente de Jira…",
			"task.service_account": "Cuenta de servicio",
			"task.service_account_placeholder": "Seleccione una cuenta de servicio…",
			"task.schema": "Esquema",
			"task.schema_placeholder": "Seleccione un esquema…",
			"task.target": "Destino",
			"task.target_placeholder": "Seleccione un destino…",
			"task.jira_schema": "Esquema de Jira",
			"task.jira_schema_all": "Todos los esquemas de Jira vinculados en esta fuente",
			"task.connection_missing": "Esta fuente no tiene ninguna conexión del plugin de Jira. Configúrela en Fuentes antes de iniciar un pull.",
			"task.connection_check_failed": "No se pudo verificar la conexión del plugin de Jira. El pull permanece bloqueado hasta que se pueda comprobar la conexión.",
			"task.core_target_linked": "Destino Core — vinculado: {{schema}}",
			"task.core_target_new": "Destino Core — se creará un nuevo esquema.",
			"task.core_targets_all": "Destinos Core — vinculados: {{schemas}}",
			"task.core_target_none": "Ningún esquema Core vinculado. Seleccione un esquema de Jira para crear un nuevo esquema Core.",
			"task.jira_schema_help": "Seleccione un esquema para hacer pull únicamente de ese esquema.",
			"task.jira_schema_loading": "Cargando esquemas de Jira…",
			"task.jira_schema_load_failed": "No se pudieron cargar los esquemas de Jira: {{message}}. El pull se puede ejecutar igualmente para todos los esquemas.",
			"task.include_comments": "Incluir comentarios y archivos adjuntos",
			"task.include_comments_help": "También importa comentarios y archivos adjuntos de Jira. El pull tarda más porque cada objeto necesita solicitudes adicionales a Jira.",
			"task.destination": "Esquema de Jira de destino",
			"task.destination_placeholder": "Seleccione un destino…",
			"task.destination_load_failed": "No se pudieron cargar los esquemas de Jira para este destino: {{message}}. Compruebe la cuenta de servicio y vuelva a seleccionar el destino.",
			"task.precheck_checking": "Comprobando si el destino está vacío…",
			"task.precheck_empty": "El destino está vacío. Listo para la exportación.",
			"task.precheck_not_empty_one": "El destino ya tiene {{count}} tipo de objeto. La exportación requiere un esquema de Jira vacío, así que seleccione uno vacío o utilice el push.",
			"task.precheck_not_empty_other": "El destino ya tiene {{count}} tipos de objeto. La exportación requiere un esquema de Jira vacío, así que seleccione uno vacío o utilice el push.",
			"task.precheck_failed": "No se pudo comprobar el destino: {{message}}. La exportación permanece bloqueada hasta que la comprobación se realice correctamente.",
			"task.precheck_retry": "Comprobar de nuevo",
			"task.no_sources": "Todavía no hay fuentes de Jira. Añada una en Fuentes.",
			"task.no_targets": "Todavía no hay destinos de Jira. Añada uno en Destinos.",
			"task.no_service_accounts": "{{kind}} aún no tiene ninguna cuenta de servicio utilizable. Añada una en Cuentas de servicio.",
			"task.action_open_sources": "Abrir Fuentes",
			"task.action_open_targets": "Abrir Destinos",
			"task.action_open_service_accounts": "Abrir cuentas de servicio",
			"connector.strategy_label": "Gestión de conflictos predeterminada",
			"connector.strategy_manual": "Revisar manualmente",
			"connector.strategy_prefer_local": "Preferir valores de IndraMesh",
			"connector.strategy_prefer_remote": "Preferir valores de Jira",
			"connector.role_help_source": "Se aplica al hacer pull desde Jira.",
			"connector.role_help_target": "Se aplica al hacer push a Jira.",
			"connector.scope_help": "Se aplica a los conflictos detectados a partir de ahora. Los conflictos que ya están abiertos mantienen su estado.",
			"connector.stale_state": "La dirección cambió después de vincular esta conexión, por lo que la sincronización con Jira está bloqueada para este registro. Si el servidor Jira se trasladó, introduzca el token de la cuenta de servicio para la nueva dirección, seleccione la cuenta abajo y revincule la conexión.",
			"connector.url_changed_warning": "Ha cambiado la dirección. Al guardarla, la sincronización con Jira se bloquea para este registro hasta que revincule la conexión, y los tokens de las cuentas de servicio deben introducirse de nuevo para la nueva dirección.",
			"connector.rebind_button": "Revincular conexión",
			"connector.rebind_confirm": "¿Revincular esta conexión de Jira a {{url}}? Si ya vincula esquemas, IndraMesh comprueba primero con la cuenta de servicio seleccionada que esta dirección ofrece los mismos esquemas y tipos de objeto de Jira. La revinculación queda registrada.",
			"connector.rebind_ok": "Conexión revinculada a la dirección actual. La sincronización con Jira vuelve a funcionar.",
			"connector.rebind_mismatch": "No revinculada: esta dirección no ofrece los esquemas y tipos de objeto de Jira vinculados, así que es otra instancia de Jira. Los vínculos no se han modificado.",
			"connector.rebind_auth": "No revinculada: Jira rechazó las credenciales de la cuenta de servicio en la nueva dirección. Introduzca su token para esta dirección en Cuentas de servicio y vuelva a intentarlo.",
			"connector.rebind_permission": "No revinculada: la cuenta de servicio no puede leer los esquemas de Assets vinculados en la nueva dirección. Concédale acceso a Assets en Jira y vuelva a intentarlo.",
			"connector.rebind_network": "No revinculada: Jira no respondió en la nueva dirección. Compruebe la dirección y que Jira es accesible desde IndraMesh.",
			"connector.rebind_needs_account": "Seleccione primero una cuenta de servicio: comprueba que la nueva dirección ofrece los mismos esquemas de Jira.",
			"connector.rebind_account_unavailable": "La cuenta de servicio seleccionada no tiene token para esta dirección. Introdúzcalo en Cuentas de servicio y vuelva a intentarlo.",
			"connector.rebind_error": "No se pudo revincular la conexión. Vuelva a intentarlo.",
			"connector.load_failed": "No se pudo cargar la configuración de la conexión de Jira. Vuelva a abrir el diálogo para intentarlo de nuevo.",
			"connector.bind_invalid_url": "{{kind}} necesita una dirección http(s) válida para que se pueda guardar la conexión de Jira.",
			"connector.bind_not_jira": "{{kind}} ya no es de tipo Jira: no es posible guardar ninguna conexión de Jira para {{kind}}.",
			"connector.bind_failed": "No se pudo guardar la conexión de Jira. Compruebe la dirección e inténtelo de nuevo.",
			"connector.account_help": "Se guarda con la configuración del conector y se preselecciona para la prueba de conexión y las tareas de Jira.",
			"connector.test_button": "Probar conexión",
			"connector.create_account_button": "Crear cuenta de servicio",
			"connector.tested_url_hint": "Prueba la dirección guardada {{url}}.",
			"connector.unsaved_url_hint": "Guarde primero para probar la dirección que acaba de introducir.",
			"connector.new_record_test_disabled": "Guarde {{kind}} primero. Después estará disponible la prueba de conexión: asigne una cuenta de servicio a {{kind}} y realice la prueba aquí.",
			"connector.no_account_test_disabled": "Añada una cuenta de servicio para {{kind}} para probar la conexión.",
			"connector.manage_link": "Gestionar cuentas de servicio",
			"connector.result_ok": "Conectado. Jira ha aceptado la cuenta de servicio.",
			"connector.result_auth": "Jira ha rechazado las credenciales de la cuenta de servicio. Actualice su token en Cuentas de servicio y vuelva a probar.",
			"connector.result_permission": "Jira ha aceptado el inicio de sesión, pero la cuenta no puede leer esquemas de Assets. Concédale acceso a Assets en Jira y vuelva a probar.",
			"connector.result_network": "Jira no respondió en {{url}}. Compruebe la dirección y que Jira sea accesible desde IndraMesh.",
			"connector.result_not_found": "Jira no tiene ningún esquema con este ID. Compruebe el esquema y vuelva a probar.",
			"connector.result_error": "La prueba de conexión ha fallado. Compruebe la dirección y la cuenta de servicio y vuelva a probar.",
			"connector.result_internal_address": "Esta dirección está en una red interna, por eso IndraMesh no envía el token allí. Un superusuario puede permitirla con «Permitir una dirección interna» en este formulario; después, vuelva a probar.",
			"section.schema.title": "Sincronización con Jira",
			"section.schema.tab": "Jira Sync",
			"section.heading_link_direction": "Vinculación y dirección",
			"section.heading_status": "Estado",
			"section.heading_attributes": "Atributos",
			"section.schema_id_label": "Esquema de Jira",
			"section.object_type_id_label": "ID de tipo de objeto de Jira",
			"section.object_label": "Objeto de Jira",
			"section.object_id_hint": "ID {{id}}",
			"section.object_id_label": "ID de objeto de Jira",
			"section.sync_label": "Sincronización",
			"section.attribute_jira_id": "ID de Jira",
			"section.attribute_name": "Atributo",
			"section.sync_direction_column": "Dirección de sincronización",
			"section.effective_direction_column": "Dirección efectiva",
			"section.not_in_jira": "No está en Jira",
			"section.unlinked_schema": "Este esquema no está vinculado a Jira. Ejecute un pull de Jira para su fuente para vincularlo.",
			"section.unlinked_object_type": "Este tipo de objeto no está vinculado a Jira.",
			"section.unlinked_object": "Este objeto no está vinculado a Jira.",
			"section.stale": "Desactualizado: la fuente apunta ahora a otra dirección de Jira. Ejecute un pull para revincular este esquema.",
			"section.last_pull": "Último pull",
			"section.last_push": "Último push",
			"section.run_completed": "Completado {{date}}",
			"section.run_failed": "Fallido {{date}}",
			"section.run_cancelled": "Cancelado {{date}}",
			"section.run_running": "En ejecución desde {{date}}",
			"section.run_queued": "En cola",
			"section.never_pulled": "Nunca se ha ejecutado un pull",
			"section.never_pushed": "Nunca se ha ejecutado un push",
			"section.unfinished_pulls": "Pulls sin terminar",
			"section.unfinished_none": "Ninguno",
			"section.unfinished_one": "{{count}} tipo de objeto se reanuda en el próximo pull",
			"section.unfinished_other": "{{count}} tipos de objeto se reanudan en el próximo pull",
			"section.open_conflicts": "Conflictos abiertos",
			"section.conflicts_none": "Ninguno",
			"section.conflicts_summary": "{{pull}} de pulls, {{push}} de pushes",
			"section.review_conflicts": "Revisar conflictos",
			"section.loading": "Cargando detalles de Jira…",
			"section.load_error": "No se pudieron cargar los detalles de Jira: {{message}}.",
			"section.retry": "Reintentar",
			"section.object_syncing": "Sincronizado con Jira",
			"section.object_detached": "Desvinculado de Jira",
			"section.object_lock_hint": "Los valores de los atributos de solo pull están bloqueados aquí y solo cambian mediante un pull de Jira. Desvincule el objeto para editarlos.",
			"section.detach_button": "Desvincular de Jira",
			"section.reattach_button": "Volver a vincular a Jira",
			"section.detach_confirm": "¿Desvincular “{{name}}” de Jira? Sus valores se mantienen tal cual y pasan a ser editables aquí. Los pulls y los pushes omiten este objeto hasta que lo vuelva a vincular.",
			"section.reattach_confirm": "¿Volver a vincular “{{name}}” a Jira? Los valores de solo pull se bloquean de nuevo y el próximo pull los sustituye por los valores de Jira.",
			"section.detach_toast": "Se ha desvinculado “{{name}}” de Jira.",
			"section.reattach_toast": "Se ha vuelto a vincular “{{name}}” a Jira.",
			"section.detach_error": "No se ha podido desvincular “{{name}}”: {{message}}.",
			"section.reattach_error": "No se ha podido volver a vincular “{{name}}”: {{message}}.",
			"section.detach_stale": "El vínculo de este objeto con Jira está desactualizado. Ejecute un pull de su fuente e inténtelo de nuevo.",
			"direction.label": "Dirección de sincronización",
			"direction.inherit": "Heredar",
			"direction.default_both": "Predeterminado (ambas direcciones)",
			"direction.both": "Ambas direcciones",
			"direction.pull": "Solo pull desde Jira",
			"direction.push": "Solo push a Jira",
			"direction.none": "No sincronizar",
			"direction.effective": "Efectivo: {{direction}}.",
			"direction.origin_attribute": "Definido aquí.",
			"direction.origin_object_type": "Heredado del tipo de objeto.",
			"direction.origin_schema": "Heredado del esquema.",
			"direction.origin_default": "Predeterminado porque ningún nivel define una dirección.",
			"direction.lock_hint": "Bloqueado en IndraMesh: los valores solo cambian mediante un pull de Jira.",
			"direction.saving": "Guardando…",
			"direction.saved": "Guardado",
			"direction.save_error": "No se ha podido guardar la dirección: {{message}}. Sigue aplicándose la configuración anterior.",
			"link.open_in_jira": "Abrir {{id}} en Jira (se abre en una pestaña nueva)",
			"badge.media.label": "Jira",
			"badge.media.title": "Importado de Jira. Solo lectura aquí.",
			"badge.object.linked.label": "Jira",
			"badge.object.detached.label": "Desvinculado",
			"badge.attribute.pull_only.label": "Solo pull",
			"badge.attribute.pull_only.title": "Solo cambia mediante un pull de Jira. Desvincule el objeto para editarlo aquí.",
			"conflicts.nav.label": "Conflictos de Jira",
			"conflicts.nav.badge_one": "{{count}} conflicto de Jira abierto",
			"conflicts.nav.badge_other": "{{count}} conflictos de Jira abiertos",
			"conflicts.nav.badge_overflow": "Más de 99 conflictos de Jira abiertos",
			"conflicts.page.title": "Conflictos de Jira",
			"conflicts.page.description": "Valores que han cambiado tanto en IndraMesh como en Jira desde la última sincronización. Compare ambos lados y elija qué valores conservar.",
			"conflicts.page.empty_title": "No hay conflictos de Jira abiertos",
			"conflicts.page.empty_body": "Cuando un valor cambia tanto en IndraMesh como en Jira entre sincronizaciones, el conflicto aparece aquí para que usted decida.",
			"conflicts.page.no_results_title": "Ningún conflicto coincide con estos filtros",
			"conflicts.page.no_results_body": "Cambie el filtro de esquema, dirección o estado para ver otros conflictos.",
			"conflicts.page.load_error_title": "No se han podido cargar los conflictos de Jira",
			"conflicts.page.load_error": "No se han podido cargar los conflictos de Jira: {{message}}. Recargue la página para intentarlo de nuevo.",
			"conflicts.page.no_access_title": "No tiene acceso a los conflictos de Jira",
			"conflicts.page.no_access": "Solicite a un administrador el permiso de lectura de Conflictos.",
			"conflicts.filter.schema": "Esquema",
			"conflicts.filter.schema_all": "Todos los esquemas",
			"conflicts.filter.direction": "Detectado durante",
			"conflicts.filter.direction_all": "Pulls y pushes",
			"conflicts.filter.direction_pull": "Pulls",
			"conflicts.filter.direction_push": "Pushes",
			"conflicts.filter.status": "Estado",
			"conflicts.column.object": "Objeto",
			"conflicts.column.attribute": "Atributo",
			"conflicts.column.schema": "Esquema",
			"conflicts.column.direction": "Detectado durante",
			"conflicts.column.changed": "Último cambio",
			"conflicts.column.status": "Estado",
			"conflicts.column.actions": "Acciones",
			"conflicts.direction.pull": "Pull",
			"conflicts.direction.push": "Push",
			"conflicts.status.pending": "Abierto",
			"conflicts.status.resolved_keep_local": "Valores de IndraMesh conservados",
			"conflicts.status.resolved_keep_remote": "Valores de Jira conservados",
			"conflicts.status.resolved_auto": "Resuelto automáticamente",
			"conflicts.row.review": "Revisar",
			"conflicts.row.details": "Detalles",
			"conflicts.row.review_aria": "Revisar el conflicto de {{attribute}} en “{{object}}”",
			"conflicts.row.details_aria": "Mostrar los detalles de {{attribute}} en “{{object}}”",
			"conflicts.detail.summary_one": "{{count}} valor difiere entre IndraMesh y Jira.",
			"conflicts.detail.summary_other": "{{count}} valores difieren entre IndraMesh y Jira.",
			"conflicts.detail.summary_plain": "IndraMesh y Jira tienen valores diferentes.",
			"conflicts.detail.left": "En IndraMesh ({{count}})",
			"conflicts.detail.right": "En Jira ({{count}})",
			"conflicts.item.not_in_jira": "No está en Jira",
			"conflicts.item.not_in_indramesh": "No está en IndraMesh",
			"conflicts.no_value": "Sin valor",
			"conflicts.value.yes": "Sí",
			"conflicts.value.no": "No",
			"conflicts.reference_fallback": "Objeto de Jira {{id}}",
			"conflicts.account.label": "Cuenta de servicio",
			"conflicts.account.placeholder": "Seleccione una cuenta de servicio…",
			"conflicts.account.help": "Se usa para escribir los valores conservados.",
			"conflicts.account.none_help": "Este conflicto aún no tiene una cuenta de servicio válida. Añada una en Cuentas de servicio.",
			"conflicts.account.manage": "Gestionar cuentas de servicio",
			"conflicts.action.keep_local": "Conservar valores de IndraMesh",
			"conflicts.action.keep_remote": "Conservar valores de Jira",
			"conflicts.action.consequence": "“Conservar valores de IndraMesh” escribe estos valores en Jira. “Conservar valores de Jira” los reemplaza en IndraMesh.",
			"conflicts.resolved.keep_local": "Valores de IndraMesh conservados el {{date}}.",
			"conflicts.resolved.keep_remote": "Valores de Jira conservados el {{date}}.",
			"conflicts.resolved.auto": "Resuelto automáticamente el {{date}}.",
			"conflicts.toast.keep_local": "Valores de IndraMesh conservados para {{attribute}} en “{{object}}”.",
			"conflicts.toast.keep_remote": "Valores de Jira conservados para {{attribute}} en “{{object}}”.",
			"conflicts.error.stale_version": "Otra persona ha modificado este conflicto. La lista se ha actualizado, revíselo de nuevo.",
			"conflicts.error.no_link": "Este objeto ya no está vinculado a Jira o su vínculo está desactualizado. Ejecute un pull de su fuente y revise el conflicto de nuevo.",
			"conflicts.error.direction": "Este atributo ya no se sincroniza en ambas direcciones, por lo que el conflicto no puede resolverse aquí. Establezca primero su dirección en Ambas direcciones.",
			"conflicts.error.jira": "Jira no ha aceptado el cambio: {{message}}. El conflicto sigue abierto.",
			"conflicts.error.generic": "No se ha podido resolver el conflicto: {{message}}.",
			"conflicts.load_more": "Cargar más conflictos",
			"task.target_schema": "Esquema Core",
			"task.target_schema_help": "Haga un pull a un esquema vacío existente de esta fuente para conservar su nombre y su prefijo de clave, o cree un nuevo esquema con el nombre del esquema de Jira.",
			"task.target_schema_new": "Crear un nuevo esquema",
			"task.core_target_adopt": "Destino Core — se vinculará el esquema existente {{schema}}.",
			"task.target_schema_none": "Esta fuente no tiene ningún esquema vacío al que hacer pull. Para elegir usted mismo el nombre y el prefijo de clave, cree primero un esquema vacío para esta fuente.",
			"section.link_requires_empty": "Aquí solo se puede vincular un esquema vacío (sin tipos de objeto) a un esquema de Jira existente.",
			"section.link_toast": "Vinculado a Jira. El siguiente pull de esta fuente rellenará este esquema.",
			"section.link_error": "No se ha podido vincular este esquema: {{message}}.",
			"section.link_help": "Vincule este esquema vacío a un esquema de Jira. Todavía no se importa nada: el siguiente pull de esta fuente lo rellenará y conservará este nombre y este prefijo de clave.",
			"section.link_jira_placeholder": "Seleccione un esquema de Jira…",
			"section.link_load_failed": "No se han podido cargar los esquemas de Jira: {{message}}.",
			"section.link_button": "Vincular a esquema de Jira"
		},
		fr: {
			"task.source": "Source",
			"task.source_placeholder": "Sélectionner une source Jira…",
			"task.service_account": "Compte de service",
			"task.service_account_placeholder": "Sélectionner un compte de service…",
			"task.schema": "Schéma",
			"task.schema_placeholder": "Sélectionner un schéma…",
			"task.target": "Cible",
			"task.target_placeholder": "Sélectionner une cible…",
			"task.jira_schema": "Schéma Jira",
			"task.jira_schema_all": "Tous les schémas Jira liés dans cette source",
			"task.connection_missing": "Cette source n'a pas de connexion au plugin Jira. Configurez-la sous Sources avant de lancer un pull.",
			"task.connection_check_failed": "La connexion au plugin Jira n'a pas pu être vérifiée. Le pull reste bloqué jusqu'à ce que la connexion puisse être vérifiée.",
			"task.core_target_linked": "Cible Core — liée : {{schema}}",
			"task.core_target_new": "Cible Core — un nouveau schéma sera créé.",
			"task.core_targets_all": "Cibles Core — liées : {{schemas}}",
			"task.core_target_none": "Aucun schéma Core lié. Sélectionnez un schéma Jira pour créer un nouveau schéma Core.",
			"task.jira_schema_help": "Choisissez un schéma pour ne récupérer que celui-ci.",
			"task.jira_schema_loading": "Chargement des schémas Jira…",
			"task.jira_schema_load_failed": "Impossible de charger les schémas Jira : {{message}}. Le pull peut quand même s'exécuter pour tous les schémas.",
			"task.include_comments": "Inclure les commentaires et les pièces jointes",
			"task.include_comments_help": "Importe aussi les commentaires et les pièces jointes Jira. Le pull prend plus de temps, car chaque objet nécessite des requêtes Jira supplémentaires.",
			"task.destination": "Schéma Jira de destination",
			"task.destination_placeholder": "Sélectionner une destination…",
			"task.destination_load_failed": "Impossible de charger les schémas Jira pour cette cible : {{message}}. Vérifiez le compte de service, puis sélectionnez à nouveau la cible.",
			"task.precheck_checking": "Vérification si la destination est vide…",
			"task.precheck_empty": "La destination est vide. Prêt pour l'export.",
			"task.precheck_not_empty_one": "La destination contient déjà {{count}} type d'objet. L'export nécessite un schéma Jira vide ; choisissez-en un vide ou utilisez plutôt le push.",
			"task.precheck_not_empty_other": "La destination contient déjà {{count}} types d'objet. L'export nécessite un schéma Jira vide ; choisissez-en un vide ou utilisez plutôt le push.",
			"task.precheck_failed": "Impossible de vérifier la destination : {{message}}. L'export reste bloqué jusqu'à ce que la vérification réussisse.",
			"task.precheck_retry": "Vérifier à nouveau",
			"task.no_sources": "Il n'y a pas encore de sources Jira. Ajoutez-en une sous Sources.",
			"task.no_targets": "Il n'y a pas encore de cibles Jira. Ajoutez-en une sous Cibles.",
			"task.no_service_accounts": "Cette {{kind}} n'a pas encore de compte de service utilisable. Ajoutez-en un sous Comptes de service.",
			"task.action_open_sources": "Ouvrir les sources",
			"task.action_open_targets": "Ouvrir les cibles",
			"task.action_open_service_accounts": "Ouvrir les comptes de service",
			"connector.strategy_label": "Gestion des conflits par défaut",
			"connector.strategy_manual": "Examiner manuellement",
			"connector.strategy_prefer_local": "Préférer les valeurs IndraMesh",
			"connector.strategy_prefer_remote": "Préférer les valeurs Jira",
			"connector.role_help_source": "Utilisé lors du pull depuis Jira.",
			"connector.role_help_target": "Utilisé lors du push vers Jira.",
			"connector.scope_help": "S'applique aux conflits détectés à partir de maintenant. Les conflits déjà ouverts conservent leur état.",
			"connector.stale_state": "L'adresse a changé après l'association de cette connexion ; la synchronisation Jira est verrouillée pour cet enregistrement. Si le serveur Jira a déménagé, saisissez le jeton du compte de service pour la nouvelle adresse, sélectionnez le compte ci-dessous et réassociez la connexion.",
			"connector.url_changed_warning": "Vous avez modifié l'adresse. L'enregistrer verrouille la synchronisation Jira pour cet enregistrement jusqu'à la réassociation de la connexion, et les jetons des comptes de service doivent être saisis à nouveau pour la nouvelle adresse.",
			"connector.rebind_button": "Réassocier la connexion",
			"connector.rebind_confirm": "Réassocier cette connexion Jira à {{url}} ? Si elle lie déjà des schémas, IndraMesh vérifie d'abord avec le compte de service sélectionné que cette adresse fournit les mêmes schémas et types d'objet Jira. La réassociation est journalisée.",
			"connector.rebind_ok": "Connexion réassociée à l'adresse actuelle. La synchronisation Jira fonctionne à nouveau.",
			"connector.rebind_mismatch": "Non réassociée : cette adresse ne fournit pas les schémas et types d'objet Jira liés ; il s'agit donc d'une autre instance Jira. Les liens restent inchangés.",
			"connector.rebind_auth": "Non réassociée : Jira a refusé les identifiants du compte de service à la nouvelle adresse. Saisissez son jeton pour cette adresse dans Comptes de service, puis réessayez.",
			"connector.rebind_permission": "Non réassociée : le compte de service ne peut pas lire les schémas Assets liés à la nouvelle adresse. Accordez-lui l'accès à Assets dans Jira, puis réessayez.",
			"connector.rebind_network": "Non réassociée : Jira n'a pas répondu à la nouvelle adresse. Vérifiez l'adresse et que Jira est joignable depuis IndraMesh.",
			"connector.rebind_needs_account": "Sélectionnez d'abord un compte de service : il vérifie que la nouvelle adresse fournit les mêmes schémas Jira.",
			"connector.rebind_account_unavailable": "Le compte de service sélectionné n'a pas de jeton pour cette adresse. Saisissez-le dans Comptes de service, puis réessayez.",
			"connector.rebind_error": "La connexion n'a pas pu être réassociée. Réessayez.",
			"connector.load_failed": "Impossible de charger les paramètres de connexion Jira. Rouvrez la boîte de dialogue pour réessayer.",
			"connector.bind_invalid_url": "Une adresse http(s) valide est nécessaire pour {{kind}} avant que la connexion Jira puisse être enregistrée.",
			"connector.bind_not_jira": "{{kind}} n'est plus un {{kind}} Jira ; aucune connexion Jira ne peut donc être enregistrée.",
			"connector.bind_failed": "La connexion Jira n'a pas pu être enregistrée. Vérifiez l'adresse et réessayez.",
			"connector.account_help": "Enregistré avec les paramètres du connecteur et présélectionné pour le test de connexion et les tâches Jira.",
			"connector.test_button": "Tester la connexion",
			"connector.create_account_button": "Créer un compte de service",
			"connector.tested_url_hint": "Teste l'adresse enregistrée {{url}}.",
			"connector.unsaved_url_hint": "Enregistrez d'abord pour tester l'adresse que vous venez de saisir.",
			"connector.new_record_test_disabled": "Enregistrez d'abord {{kind}}. Le test de connexion est ensuite disponible : affectez un compte de service à {{kind}} et testez ici.",
			"connector.no_account_test_disabled": "Ajoutez un compte de service pour {{kind}} afin de tester la connexion.",
			"connector.manage_link": "Gérer les comptes de service",
			"connector.result_ok": "Connecté. Jira a accepté le compte de service.",
			"connector.result_auth": "Jira a rejeté les identifiants du compte de service. Mettez à jour son jeton sous Comptes de service, puis testez à nouveau.",
			"connector.result_permission": "Jira a accepté la connexion, mais le compte ne peut pas lire les schémas Assets. Accordez-lui l'accès à Assets dans Jira, puis testez à nouveau.",
			"connector.result_network": "Jira n'a pas répondu à {{url}}. Vérifiez l'adresse et que Jira est joignable depuis IndraMesh.",
			"connector.result_not_found": "Jira n'a aucun schéma avec cet ID. Vérifiez le schéma, puis testez à nouveau.",
			"connector.result_error": "Le test de connexion a échoué. Vérifiez l'adresse et le compte de service, puis testez à nouveau.",
			"connector.result_internal_address": "Cette adresse se trouve dans un réseau interne, IndraMesh n'y envoie donc pas le jeton. Un superutilisateur peut l'autoriser avec « Autoriser une adresse interne » dans ce formulaire, puis tester à nouveau.",
			"section.schema.title": "Synchronisation Jira",
			"section.schema.tab": "Jira Sync",
			"section.heading_link_direction": "Lien et direction",
			"section.heading_status": "Statut",
			"section.heading_attributes": "Attributs",
			"section.schema_id_label": "Schéma Jira",
			"section.object_type_id_label": "ID du type d'objet Jira",
			"section.object_label": "Objet Jira",
			"section.object_id_hint": "ID {{id}}",
			"section.object_id_label": "ID de l'objet Jira",
			"section.sync_label": "Synchronisation",
			"section.attribute_jira_id": "ID Jira",
			"section.attribute_name": "Attribut",
			"section.sync_direction_column": "Sens de synchronisation",
			"section.effective_direction_column": "Sens effectif",
			"section.not_in_jira": "Absent de Jira",
			"section.unlinked_schema": "Ce schéma n'est pas lié à Jira. Lancez un pull Jira pour sa source afin de le lier.",
			"section.unlinked_object_type": "Ce type d'objet n'est pas lié à Jira.",
			"section.unlinked_object": "Cet objet n'est pas lié à Jira.",
			"section.stale": "Obsolète : la source pointe désormais vers une autre adresse Jira. Lancez un pull pour relier à nouveau ce schéma.",
			"section.last_pull": "Dernier pull",
			"section.last_push": "Dernier push",
			"section.run_completed": "Terminé {{date}}",
			"section.run_failed": "Échoué {{date}}",
			"section.run_cancelled": "Annulé {{date}}",
			"section.run_running": "En cours depuis {{date}}",
			"section.run_queued": "En file d'attente",
			"section.never_pulled": "Jamais de pull",
			"section.never_pushed": "Jamais de push",
			"section.unfinished_pulls": "Pulls inachevés",
			"section.unfinished_none": "Aucun",
			"section.unfinished_one": "{{count}} type d'objet sera repris au prochain pull",
			"section.unfinished_other": "{{count}} types d'objet seront repris au prochain pull",
			"section.open_conflicts": "Conflits ouverts",
			"section.conflicts_none": "Aucun",
			"section.conflicts_summary": "{{pull}} issus des pulls, {{push}} issus des pushes",
			"section.review_conflicts": "Vérifier les conflits",
			"section.loading": "Chargement des détails Jira…",
			"section.load_error": "Impossible de charger les détails Jira : {{message}}.",
			"section.retry": "Réessayer",
			"section.object_syncing": "Synchronisé avec Jira",
			"section.object_detached": "Détaché de Jira",
			"section.object_lock_hint": "Les valeurs des attributs en pull uniquement sont verrouillées ici et ne changent que via un pull Jira. Détachez l'objet pour les modifier.",
			"section.detach_button": "Détacher de Jira",
			"section.reattach_button": "Rattacher à Jira",
			"section.detach_confirm": "Détacher « {{name}} » de Jira ? Ses valeurs restent inchangées et deviennent modifiables ici. Les pulls et pushes ignorent cet objet jusqu'à ce que vous le rattachiez.",
			"section.reattach_confirm": "Rattacher « {{name}} » à Jira ? Les valeurs en pull uniquement seront de nouveau verrouillées et le prochain pull les remplacera par les valeurs de Jira.",
			"section.detach_toast": "« {{name}} » détaché de Jira.",
			"section.reattach_toast": "« {{name}} » rattaché à Jira.",
			"section.detach_error": "Impossible de détacher « {{name}} » : {{message}}.",
			"section.reattach_error": "Impossible de rattacher « {{name}} » : {{message}}.",
			"section.detach_stale": "Le lien Jira de cet objet est obsolète. Lancez un pull pour sa source, puis réessayez.",
			"direction.label": "Sens de synchronisation",
			"direction.inherit": "Hériter",
			"direction.default_both": "Par défaut (les deux sens)",
			"direction.both": "Les deux sens",
			"direction.pull": "Pull depuis Jira uniquement",
			"direction.push": "Push vers Jira uniquement",
			"direction.none": "Ne pas synchroniser",
			"direction.effective": "Effectif : {{direction}}.",
			"direction.origin_attribute": "Défini ici.",
			"direction.origin_object_type": "Hérité du type d'objet.",
			"direction.origin_schema": "Hérité du schéma.",
			"direction.origin_default": "Par défaut, car aucun niveau ne définit de sens.",
			"direction.lock_hint": "Verrouillé dans IndraMesh : les valeurs ne changent que par un pull Jira.",
			"direction.saving": "Enregistrement…",
			"direction.saved": "Enregistré",
			"direction.save_error": "Impossible d'enregistrer le sens : {{message}}. Le paramètre précédent reste applicable.",
			"link.open_in_jira": "Ouvrir {{id}} dans Jira (s'ouvre dans un nouvel onglet)",
			"badge.media.label": "Jira",
			"badge.media.title": "Importé depuis Jira. Lecture seule ici.",
			"badge.object.linked.label": "Jira",
			"badge.object.detached.label": "Détaché",
			"badge.attribute.pull_only.label": "Pull uniquement",
			"badge.attribute.pull_only.title": "Ne change que par un pull Jira. Détachez l'objet pour le modifier ici.",
			"conflicts.nav.label": "Conflits Jira",
			"conflicts.nav.badge_one": "{{count}} conflit Jira ouvert",
			"conflicts.nav.badge_other": "{{count}} conflits Jira ouverts",
			"conflicts.nav.badge_overflow": "Plus de 99 conflits Jira ouverts",
			"conflicts.page.title": "Conflits Jira",
			"conflicts.page.description": "Valeurs modifiées à la fois dans IndraMesh et dans Jira depuis la dernière synchronisation. Comparez les deux côtés, puis choisissez les valeurs à conserver.",
			"conflicts.page.empty_title": "Aucun conflit Jira ouvert",
			"conflicts.page.empty_body": "Lorsqu'une valeur change à la fois dans IndraMesh et dans Jira entre deux synchronisations, le conflit apparaît ici pour que vous puissiez en décider.",
			"conflicts.page.no_results_title": "Aucun conflit ne correspond à ces filtres",
			"conflicts.page.no_results_body": "Modifiez le filtre de schéma, de sens ou de statut pour voir d'autres conflits.",
			"conflicts.page.load_error_title": "Impossible de charger les conflits Jira",
			"conflicts.page.load_error": "Impossible de charger les conflits Jira : {{message}}. Rechargez la page pour réessayer.",
			"conflicts.page.no_access_title": "Vous n'avez pas accès aux conflits Jira",
			"conflicts.page.no_access": "Demandez à un administrateur l'autorisation de lecture sur les conflits.",
			"conflicts.filter.schema": "Schéma",
			"conflicts.filter.schema_all": "Tous les schémas",
			"conflicts.filter.direction": "Détecté lors de",
			"conflicts.filter.direction_all": "Pulls et pushes",
			"conflicts.filter.direction_pull": "Pulls",
			"conflicts.filter.direction_push": "Pushes",
			"conflicts.filter.status": "Statut",
			"conflicts.column.object": "Objet",
			"conflicts.column.attribute": "Attribut",
			"conflicts.column.schema": "Schéma",
			"conflicts.column.direction": "Détecté lors de",
			"conflicts.column.changed": "Dernière modification",
			"conflicts.column.status": "Statut",
			"conflicts.column.actions": "Actions",
			"conflicts.direction.pull": "Pull",
			"conflicts.direction.push": "Push",
			"conflicts.status.pending": "Ouvert",
			"conflicts.status.resolved_keep_local": "Valeurs IndraMesh conservées",
			"conflicts.status.resolved_keep_remote": "Valeurs Jira conservées",
			"conflicts.status.resolved_auto": "Résolu automatiquement",
			"conflicts.row.review": "Examiner",
			"conflicts.row.details": "Détails",
			"conflicts.row.review_aria": "Examiner le conflit pour {{attribute}} sur « {{object}} »",
			"conflicts.row.details_aria": "Afficher les détails pour {{attribute}} sur « {{object}} »",
			"conflicts.detail.summary_one": "{{count}} valeur diffère entre IndraMesh et Jira.",
			"conflicts.detail.summary_other": "{{count}} valeurs diffèrent entre IndraMesh et Jira.",
			"conflicts.detail.summary_plain": "IndraMesh et Jira ont des valeurs différentes.",
			"conflicts.detail.left": "Dans IndraMesh ({{count}})",
			"conflicts.detail.right": "Dans Jira ({{count}})",
			"conflicts.item.not_in_jira": "Absent de Jira",
			"conflicts.item.not_in_indramesh": "Absent d'IndraMesh",
			"conflicts.no_value": "Aucune valeur",
			"conflicts.value.yes": "Oui",
			"conflicts.value.no": "Non",
			"conflicts.reference_fallback": "Objet Jira {{id}}",
			"conflicts.account.label": "Compte de service",
			"conflicts.account.placeholder": "Sélectionner un compte de service…",
			"conflicts.account.help": "Utilisé pour écrire les valeurs conservées.",
			"conflicts.account.none_help": "Ce conflit n'a pas encore de compte de service admissible. Ajoutez-en un sous Comptes de service.",
			"conflicts.account.manage": "Gérer les comptes de service",
			"conflicts.action.keep_local": "Conserver les valeurs IndraMesh",
			"conflicts.action.keep_remote": "Conserver les valeurs Jira",
			"conflicts.action.consequence": "« Conserver les valeurs IndraMesh » écrit ces valeurs dans Jira. « Conserver les valeurs Jira » les remplace dans IndraMesh.",
			"conflicts.resolved.keep_local": "Valeurs IndraMesh conservées le {{date}}.",
			"conflicts.resolved.keep_remote": "Valeurs Jira conservées le {{date}}.",
			"conflicts.resolved.auto": "Résolu automatiquement le {{date}}.",
			"conflicts.toast.keep_local": "Valeurs IndraMesh conservées pour {{attribute}} sur « {{object}} ».",
			"conflicts.toast.keep_remote": "Valeurs Jira conservées pour {{attribute}} sur « {{object}} ».",
			"conflicts.error.stale_version": "Quelqu'un d'autre a modifié ce conflit. La liste a été actualisée, examinez-le à nouveau.",
			"conflicts.error.no_link": "Cet objet n'est plus lié à Jira, ou son lien est obsolète. Lancez un pull pour sa source, puis examinez le conflit à nouveau.",
			"conflicts.error.direction": "Cet attribut ne se synchronise plus dans les deux sens, le conflit ne peut donc pas être résolu ici. Définissez d'abord son sens sur Les deux sens.",
			"conflicts.error.jira": "Jira n'a pas accepté la modification : {{message}}. Le conflit reste ouvert.",
			"conflicts.error.generic": "Le conflit n'a pas pu être résolu : {{message}}.",
			"conflicts.load_more": "Charger plus de conflits",
			"task.target_schema": "Schéma Core",
			"task.target_schema_help": "Faire un pull vers un schéma vide existant de cette source afin de conserver son nom et son préfixe de clé, ou créer un nouveau schéma nommé d'après le schéma Jira.",
			"task.target_schema_new": "Créer un nouveau schéma",
			"task.core_target_adopt": "Cible Core — le schéma existant {{schema}} sera lié.",
			"task.target_schema_none": "Cette source n'a aucun schéma vide vers lequel faire un pull. Pour choisir vous-même le nom et le préfixe de clé, créez d'abord un schéma vide pour cette source.",
			"section.link_requires_empty": "Seul un schéma vide (sans types d'objet) peut être lié ici à un schéma Jira existant.",
			"section.link_toast": "Lié à Jira. Le prochain pull de cette source remplira ce schéma.",
			"section.link_error": "Impossible de lier ce schéma : {{message}}.",
			"section.link_help": "Liez ce schéma vide à un schéma Jira. Rien n'est encore importé : le prochain pull de cette source le remplira et conservera ce nom et ce préfixe de clé.",
			"section.link_jira_placeholder": "Sélectionner un schéma Jira…",
			"section.link_load_failed": "Impossible de charger les schémas Jira : {{message}}.",
			"section.link_button": "Lier à un schéma Jira"
		},
		pt: {
			"task.source": "Origem",
			"task.source_placeholder": "Selecionar uma origem Jira…",
			"task.service_account": "Conta de serviço",
			"task.service_account_placeholder": "Selecionar uma conta de serviço…",
			"task.schema": "Esquema",
			"task.schema_placeholder": "Selecionar um esquema…",
			"task.target": "Destino",
			"task.target_placeholder": "Selecionar um destino…",
			"task.jira_schema": "Esquema Jira",
			"task.jira_schema_all": "Todos os esquemas Jira ligados nesta origem",
			"task.connection_missing": "Esta origem não tem ligação ao plugin Jira. Configure-a em Origens antes de iniciar um pull.",
			"task.connection_check_failed": "Não foi possível verificar a ligação ao plugin Jira. O pull permanece bloqueado até ser possível verificar a ligação.",
			"task.core_target_linked": "Destino Core — ligado: {{schema}}",
			"task.core_target_new": "Destino Core — será criado um novo esquema.",
			"task.core_targets_all": "Destinos Core — ligados: {{schemas}}",
			"task.core_target_none": "Nenhum esquema Core ligado. Selecione um esquema Jira para criar um novo esquema Core.",
			"task.jira_schema_help": "Escolha um esquema para fazer pull apenas desse esquema.",
			"task.jira_schema_loading": "A carregar esquemas Jira…",
			"task.jira_schema_load_failed": "Não foi possível carregar os esquemas Jira: {{message}}. O pull pode ainda assim ser executado para todos os esquemas.",
			"task.include_comments": "Incluir comentários e anexos",
			"task.include_comments_help": "Importa também comentários e anexos do Jira. O pull demora mais tempo porque cada objeto precisa de pedidos adicionais ao Jira.",
			"task.destination": "Esquema Jira de destino",
			"task.destination_placeholder": "Selecionar um destino…",
			"task.destination_load_failed": "Não foi possível carregar os esquemas Jira para este destino: {{message}}. Verifique a conta de serviço e volte a escolher o destino.",
			"task.precheck_checking": "A verificar se o destino está vazio…",
			"task.precheck_empty": "O destino está vazio. Pronto para a exportação.",
			"task.precheck_not_empty_one": "O destino já tem {{count}} tipo de objeto. A exportação requer um esquema Jira vazio, por isso escolha um vazio ou utilize o push.",
			"task.precheck_not_empty_other": "O destino já tem {{count}} tipos de objeto. A exportação requer um esquema Jira vazio, por isso escolha um vazio ou utilize o push.",
			"task.precheck_failed": "Não foi possível verificar o destino: {{message}}. A exportação permanece bloqueada até que a verificação seja bem-sucedida.",
			"task.precheck_retry": "Verificar novamente",
			"task.no_sources": "Ainda não existem origens Jira. Adicione uma em Origens.",
			"task.no_targets": "Ainda não existem destinos Jira. Adicione um em Destinos.",
			"task.no_service_accounts": "Este {{kind}} ainda não tem uma conta de serviço elegível. Adicione uma em Contas de serviço.",
			"task.action_open_sources": "Abrir origens",
			"task.action_open_targets": "Abrir destinos",
			"task.action_open_service_accounts": "Abrir contas de serviço",
			"connector.strategy_label": "Tratamento de conflitos predefinido",
			"connector.strategy_manual": "Rever manualmente",
			"connector.strategy_prefer_local": "Preferir valores do IndraMesh",
			"connector.strategy_prefer_remote": "Preferir valores do Jira",
			"connector.role_help_source": "Aplicável ao fazer pull do Jira.",
			"connector.role_help_target": "Aplicável ao fazer push para o Jira.",
			"connector.scope_help": "Aplica-se aos conflitos detetados a partir de agora. Os conflitos já abertos mantêm o seu estado.",
			"connector.stale_state": "O endereço foi alterado depois de esta ligação ter sido associada, pelo que a sincronização com o Jira está bloqueada para este registo. Se o servidor Jira mudou de endereço, introduza o token da conta de serviço para o novo endereço, selecione a conta abaixo e reassocie a ligação.",
			"connector.url_changed_warning": "Alterou o endereço. Ao guardar, a sincronização com o Jira fica bloqueada para este registo até reassociar a ligação, e os tokens das contas de serviço têm de ser introduzidos novamente para o novo endereço.",
			"connector.rebind_button": "Reassociar ligação",
			"connector.rebind_confirm": "Reassociar esta ligação ao Jira a {{url}}? Se já associar esquemas, o IndraMesh verifica primeiro, com a conta de serviço selecionada, que este endereço fornece os mesmos esquemas e tipos de objeto do Jira. A reassociação fica registada.",
			"connector.rebind_ok": "Ligação reassociada ao endereço atual. A sincronização com o Jira volta a funcionar.",
			"connector.rebind_mismatch": "Não reassociada: este endereço não fornece os esquemas e tipos de objeto do Jira associados, pelo que é outra instância do Jira. As associações ficaram inalteradas.",
			"connector.rebind_auth": "Não reassociada: o Jira rejeitou as credenciais da conta de serviço no novo endereço. Introduza o respetivo token para este endereço em Contas de serviço e tente novamente.",
			"connector.rebind_permission": "Não reassociada: a conta de serviço não consegue ler os esquemas do Assets associados no novo endereço. Conceda-lhe acesso ao Assets no Jira e tente novamente.",
			"connector.rebind_network": "Não reassociada: o Jira não respondeu no novo endereço. Verifique o endereço e se o Jira está acessível a partir do IndraMesh.",
			"connector.rebind_needs_account": "Selecione primeiro uma conta de serviço: ela verifica se o novo endereço fornece os mesmos esquemas do Jira.",
			"connector.rebind_account_unavailable": "A conta de serviço selecionada não tem token para este endereço. Introduza-o em Contas de serviço e tente novamente.",
			"connector.rebind_error": "Não foi possível reassociar a ligação. Tente novamente.",
			"connector.load_failed": "Não foi possível carregar as definições da ligação Jira. Volte a abrir a caixa de diálogo para tentar novamente.",
			"connector.bind_invalid_url": "O {{kind}} precisa de um endereço http(s) válido antes de a ligação Jira poder ser guardada.",
			"connector.bind_not_jira": "Este {{kind}} já não é um {{kind}} Jira, pelo que não é possível guardar uma ligação Jira.",
			"connector.bind_failed": "Não foi possível guardar a ligação Jira. Verifique o endereço e tente novamente.",
			"connector.account_help": "Guardada com as definições do conector e pré-selecionada para o teste de ligação e as tarefas Jira.",
			"connector.test_button": "Testar ligação",
			"connector.create_account_button": "Criar conta de serviço",
			"connector.tested_url_hint": "Testa o endereço guardado {{url}}.",
			"connector.unsaved_url_hint": "Guarde primeiro para testar o endereço que acabou de introduzir.",
			"connector.new_record_test_disabled": "Guarde primeiro este {{kind}}. O teste de ligação fica depois disponível: atribua uma conta de serviço a este {{kind}} e teste aqui.",
			"connector.no_account_test_disabled": "Adicione uma conta de serviço para este {{kind}} para testar a ligação.",
			"connector.manage_link": "Gerir contas de serviço",
			"connector.result_ok": "Ligado. O Jira aceitou a conta de serviço.",
			"connector.result_auth": "O Jira rejeitou as credenciais da conta de serviço. Atualize o respetivo token em Contas de serviço e teste novamente.",
			"connector.result_permission": "O Jira aceitou a autenticação, mas a conta não pode ler esquemas do Assets. Conceda-lhe acesso ao Assets no Jira e teste novamente.",
			"connector.result_network": "O Jira não respondeu em {{url}}. Verifique o endereço e se o Jira está acessível a partir do IndraMesh.",
			"connector.result_not_found": "O Jira não tem nenhum esquema com este ID. Verifique o esquema e teste novamente.",
			"connector.result_error": "O teste de ligação falhou. Verifique o endereço e a conta de serviço e teste novamente.",
			"connector.result_internal_address": "Este endereço está numa rede interna, por isso o IndraMesh não envia o token para lá. Um superutilizador pode permiti-lo com «Permitir um endereço interno» neste formulário e depois testar novamente.",
			"section.schema.title": "Sincronização Jira",
			"section.schema.tab": "Jira Sync",
			"section.heading_link_direction": "Ligação e direção",
			"section.heading_status": "Estado",
			"section.heading_attributes": "Atributos",
			"section.schema_id_label": "Esquema Jira",
			"section.object_type_id_label": "ID do tipo de objeto Jira",
			"section.object_label": "Objeto Jira",
			"section.object_id_hint": "ID {{id}}",
			"section.object_id_label": "ID do objeto Jira",
			"section.sync_label": "Sincronização",
			"section.attribute_jira_id": "ID Jira",
			"section.attribute_name": "Atributo",
			"section.sync_direction_column": "Direção de sincronização",
			"section.effective_direction_column": "Direção efetiva",
			"section.not_in_jira": "Não está no Jira",
			"section.unlinked_schema": "Este esquema não está ligado ao Jira. Execute um pull Jira para a sua origem para o ligar.",
			"section.unlinked_object_type": "Este tipo de objeto não está ligado ao Jira.",
			"section.unlinked_object": "Este objeto não está ligado ao Jira.",
			"section.stale": "Desatualizado: a origem aponta agora para um endereço Jira diferente. Execute um pull para voltar a ligar este esquema.",
			"section.last_pull": "Último pull",
			"section.last_push": "Último push",
			"section.run_completed": "Concluído em {{date}}",
			"section.run_failed": "Falhou em {{date}}",
			"section.run_cancelled": "Cancelado em {{date}}",
			"section.run_running": "Em execução desde {{date}}",
			"section.run_queued": "Em fila de espera",
			"section.never_pulled": "Nunca foi feito pull",
			"section.never_pushed": "Nunca foi feito push",
			"section.unfinished_pulls": "Pulls por concluir",
			"section.unfinished_none": "Nenhum",
			"section.unfinished_one": "{{count}} tipo de objeto continua no próximo pull",
			"section.unfinished_other": "{{count}} tipos de objeto continuam no próximo pull",
			"section.open_conflicts": "Conflitos abertos",
			"section.conflicts_none": "Nenhum",
			"section.conflicts_summary": "{{pull}} de pulls, {{push}} de pushes",
			"section.review_conflicts": "Rever conflitos",
			"section.loading": "A carregar detalhes do Jira…",
			"section.load_error": "Não foi possível carregar os detalhes do Jira: {{message}}.",
			"section.retry": "Tentar novamente",
			"section.object_syncing": "Sincronizado com o Jira",
			"section.object_detached": "Desligado do Jira",
			"section.object_lock_hint": "Os valores dos atributos só de pull estão bloqueados aqui e só mudam através de um pull Jira. Desligue o objeto para os editar.",
			"section.detach_button": "Desligar do Jira",
			"section.reattach_button": "Voltar a ligar ao Jira",
			"section.detach_confirm": "Desligar “{{name}}” do Jira? Os valores permanecem como estão e passam a ser editáveis aqui. Os pulls e os pushes ignoram este objeto até o voltar a ligar.",
			"section.reattach_confirm": "Voltar a ligar “{{name}}” ao Jira? Os valores só de pull voltam a ficar bloqueados e o próximo pull substitui-os pelos valores do Jira.",
			"section.detach_toast": "Desligado “{{name}}” do Jira.",
			"section.reattach_toast": "“{{name}}” novamente ligado ao Jira.",
			"section.detach_error": "Não foi possível desligar “{{name}}” do Jira: {{message}}.",
			"section.reattach_error": "Não foi possível voltar a ligar “{{name}}” ao Jira: {{message}}.",
			"section.detach_stale": "A ligação deste objeto ao Jira está desatualizada. Execute um pull para a sua origem e tente novamente.",
			"direction.label": "Direção de sincronização",
			"direction.inherit": "Herdar",
			"direction.default_both": "Predefinido (ambas as direções)",
			"direction.both": "Ambas as direções",
			"direction.pull": "Apenas pull do Jira",
			"direction.push": "Apenas push para o Jira",
			"direction.none": "Não sincronizar",
			"direction.effective": "Efetivo: {{direction}}.",
			"direction.origin_attribute": "Definido aqui.",
			"direction.origin_object_type": "Herdado do tipo de objeto.",
			"direction.origin_schema": "Herdado do esquema.",
			"direction.origin_default": "Predefinido porque nenhum nível define uma direção.",
			"direction.lock_hint": "Bloqueado no IndraMesh: os valores só mudam através de um pull Jira.",
			"direction.saving": "A guardar…",
			"direction.saved": "Guardado",
			"direction.save_error": "Não foi possível guardar a direção: {{message}}. A definição anterior continua a aplicar-se.",
			"link.open_in_jira": "Abrir {{id}} no Jira (abre num novo separador)",
			"badge.media.label": "Jira",
			"badge.media.title": "Importado do Jira. Apenas de leitura aqui.",
			"badge.object.linked.label": "Jira",
			"badge.object.detached.label": "Desligado",
			"badge.attribute.pull_only.label": "Apenas pull",
			"badge.attribute.pull_only.title": "Só muda através de um pull Jira. Desligue o objeto para o editar aqui.",
			"conflicts.nav.label": "Conflitos Jira",
			"conflicts.nav.badge_one": "{{count}} conflito Jira aberto",
			"conflicts.nav.badge_other": "{{count}} conflitos Jira abertos",
			"conflicts.nav.badge_overflow": "Mais de 99 conflitos Jira abertos",
			"conflicts.page.title": "Conflitos Jira",
			"conflicts.page.description": "Valores que mudaram tanto no IndraMesh como no Jira desde a última sincronização. Compare os dois lados e escolha os valores a manter.",
			"conflicts.page.empty_title": "Não há conflitos Jira abertos",
			"conflicts.page.empty_body": "Quando um valor muda tanto no IndraMesh como no Jira entre sincronizações, o conflito aparece aqui para decidir.",
			"conflicts.page.no_results_title": "Nenhum conflito corresponde a estes filtros",
			"conflicts.page.no_results_body": "Altere o filtro de esquema, direção ou estado para ver outros conflitos.",
			"conflicts.page.load_error_title": "Não foi possível carregar os conflitos Jira",
			"conflicts.page.load_error": "Não foi possível carregar os conflitos Jira: {{message}}. Recarregue a página para tentar novamente.",
			"conflicts.page.no_access_title": "Não tem acesso aos conflitos Jira",
			"conflicts.page.no_access": "Peça a um administrador a permissão de leitura de Conflitos.",
			"conflicts.filter.schema": "Esquema",
			"conflicts.filter.schema_all": "Todos os esquemas",
			"conflicts.filter.direction": "Detetado em",
			"conflicts.filter.direction_all": "Pulls e pushes",
			"conflicts.filter.direction_pull": "Pulls",
			"conflicts.filter.direction_push": "Pushes",
			"conflicts.filter.status": "Estado",
			"conflicts.column.object": "Objeto",
			"conflicts.column.attribute": "Atributo",
			"conflicts.column.schema": "Esquema",
			"conflicts.column.direction": "Detetado em",
			"conflicts.column.changed": "Última alteração",
			"conflicts.column.status": "Estado",
			"conflicts.column.actions": "Ações",
			"conflicts.direction.pull": "Pull",
			"conflicts.direction.push": "Push",
			"conflicts.status.pending": "Aberto",
			"conflicts.status.resolved_keep_local": "Valores do IndraMesh mantidos",
			"conflicts.status.resolved_keep_remote": "Valores do Jira mantidos",
			"conflicts.status.resolved_auto": "Resolvido automaticamente",
			"conflicts.row.review": "Rever",
			"conflicts.row.details": "Detalhes",
			"conflicts.row.review_aria": "Rever conflito de {{attribute}} em “{{object}}”",
			"conflicts.row.details_aria": "Mostrar detalhes de {{attribute}} em “{{object}}”",
			"conflicts.detail.summary_one": "{{count}} valor difere entre o IndraMesh e o Jira.",
			"conflicts.detail.summary_other": "{{count}} valores diferem entre o IndraMesh e o Jira.",
			"conflicts.detail.summary_plain": "O IndraMesh e o Jira têm valores diferentes.",
			"conflicts.detail.left": "No IndraMesh ({{count}})",
			"conflicts.detail.right": "No Jira ({{count}})",
			"conflicts.item.not_in_jira": "Não está no Jira",
			"conflicts.item.not_in_indramesh": "Não está no IndraMesh",
			"conflicts.no_value": "Sem valor",
			"conflicts.value.yes": "Sim",
			"conflicts.value.no": "Não",
			"conflicts.reference_fallback": "Objeto Jira {{id}}",
			"conflicts.account.label": "Conta de serviço",
			"conflicts.account.placeholder": "Selecionar uma conta de serviço…",
			"conflicts.account.help": "Utilizada para escrever os valores mantidos.",
			"conflicts.account.none_help": "Este conflito ainda não tem uma conta de serviço elegível. Adicione uma em Contas de serviço.",
			"conflicts.account.manage": "Gerir contas de serviço",
			"conflicts.action.keep_local": "Manter valores do IndraMesh",
			"conflicts.action.keep_remote": "Manter valores do Jira",
			"conflicts.action.consequence": "“Manter valores do IndraMesh” escreve estes valores no Jira. “Manter valores do Jira” substitui-os no IndraMesh.",
			"conflicts.resolved.keep_local": "Valores do IndraMesh mantidos em {{date}}.",
			"conflicts.resolved.keep_remote": "Valores do Jira mantidos em {{date}}.",
			"conflicts.resolved.auto": "Resolvido automaticamente em {{date}}.",
			"conflicts.toast.keep_local": "Valores do IndraMesh mantidos para {{attribute}} em “{{object}}”.",
			"conflicts.toast.keep_remote": "Valores do Jira mantidos para {{attribute}} em “{{object}}”.",
			"conflicts.error.stale_version": "Outra pessoa alterou este conflito. A lista foi atualizada, verifique-o novamente.",
			"conflicts.error.no_link": "Este objeto já não está ligado ao Jira, ou a sua ligação está desatualizada. Execute um pull para a sua origem e verifique o conflito novamente.",
			"conflicts.error.direction": "Este atributo já não sincroniza nos dois sentidos, pelo que o conflito não pode ser resolvido aqui. Defina primeiro a sua direção como Ambas as direções.",
			"conflicts.error.jira": "O Jira não aceitou a alteração: {{message}}. O conflito continua aberto.",
			"conflicts.error.generic": "Não foi possível resolver o conflito: {{message}}.",
			"conflicts.load_more": "Carregar mais conflitos",
			"task.target_schema": "Esquema Core",
			"task.target_schema_help": "Faça pull para um esquema vazio existente desta origem para manter o seu nome e prefixo da chave, ou crie um novo esquema com o nome do esquema Jira.",
			"task.target_schema_new": "Criar um novo esquema",
			"task.core_target_adopt": "Destino Core — o esquema existente {{schema}} será ligado.",
			"task.target_schema_none": "Esta origem não tem nenhum esquema vazio para onde fazer pull. Para escolher o nome e o prefixo da chave, crie primeiro um esquema vazio para esta origem.",
			"section.link_requires_empty": "Só um esquema vazio (sem tipos de objeto) pode ser ligado aqui a um esquema Jira existente.",
			"section.link_toast": "Ligado ao Jira. O próximo pull desta origem preenche este esquema.",
			"section.link_error": "Não foi possível ligar este esquema: {{message}}.",
			"section.link_help": "Ligue este esquema vazio a um esquema Jira. Nada é importado para já: o próximo pull desta origem preenche-o e mantém o nome e o prefixo da chave.",
			"section.link_jira_placeholder": "Selecionar um esquema Jira…",
			"section.link_load_failed": "Não foi possível carregar os esquemas Jira: {{message}}.",
			"section.link_button": "Ligar ao esquema Jira"
		}
	},
	pages: [{
		id: "jira-conflicts",
		path: "conflicts",
		component: Ft
	}],
	navItems: [{
		id: "jira-conflicts",
		label: "Jira conflicts",
		labelKey: "conflicts.nav.label",
		path: "/plugins/jira/conflicts",
		icon: "git-compare",
		group: "Integration",
		permission: "conflicts:read",
		badge: Mt,
		badgeLabel: Nt
	}],
	taskForms: [
		{
			id: "jira-task-form-pull",
			tasktype: "jira.sync-pull",
			component: ge
		},
		{
			id: "jira-task-form-push",
			tasktype: "jira.sync-push",
			component: _e
		},
		{
			id: "jira-task-form-export",
			tasktype: "jira.sync-export",
			component: ye
		}
	],
	connectorConfigEditors: [{
		id: "jira-connector-editor",
		connector_type: "jira",
		label: "Jira",
		roles: ["source", "target"],
		component: Ee,
		afterCoreSave: Te
	}],
	schemaSettingsSections: [{
		id: "jira-schema-sync",
		label: "Jira Sync",
		labelKey: "section.schema.tab",
		permission: "sync:read",
		presentation: "tab",
		component: rt
	}],
	objectTypeSettingsSections: [{
		id: "jira-object-type-sync",
		label: "Jira sync",
		labelKey: "section.schema.title",
		permission: "sync:read",
		component: at
	}],
	objectDetailSections: [{
		id: "jira-object-sync",
		label: "Jira",
		permission: "sync:read",
		presentation: "on-demand",
		component: ot
	}],
	itemBadges: [
		{
			id: "jira-media-badges",
			kinds: ["comment", "file"],
			resolve: Bt
		},
		{
			id: "jira-object-badges",
			kinds: ["object"],
			permission: "sync:read",
			resolve: Gt
		},
		{
			id: "jira-attribute-badges",
			kinds: ["attribute"],
			permission: "sync:read",
			revealWith: "jira-object-sync",
			resolve: Kt
		}
	]
};
export { qt as default };
