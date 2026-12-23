# Utility metadata and process action fixtures

Scope: #134. UtilityMock owns four asynchronous in-memory operations. A typed
response per operation supports ordered predicate rules, one-off outcomes and a
persistent fallback through MockResponse. Predicates inspect all request arguments;
the first configured matching outcome wins. An unmatched request rejects with a
configuration error. Histories are recorded on delayed completion, as for lookupObjects.
No open questions; the automation authorizes implementation through release.

Examples and checks:

- [ ] T1 Unconfigured metadata, transitions and actions reject asynchronously;
  the main form descriptor entry point exists.
- [ ] T2 Two tables and different attribute requests return distinct metadata;
  default and explicit form IDs return distinct typed descriptors.
- [ ] T3 Table/status rules return allowed or empty transitions; all four APIs
  deliver supplied errors through promise callbacks and record exact arguments.
- [ ] T4 Action name and parameters select outputs. Concurrent calls reserve
  one-off outcomes before later fixture changes; reset and fallback are observable.
- [ ] T5 Reinitialisation isolates rules and history, including pending requests;
  existing lookup fixtures and caller-supplied utilities remain usable.
- [ ] T6 Strict package consumer, README example, full build, distribution check
  and installed package cover the new public surface.

Compatibility: supported Xrm typings omit getEntityMainFormDescriptor, so expose
the documented descriptor on UtilityMock without augmenting global Xrm types.
Keep invokeProcessAction generic and its existing dictionary parameter compatible.
Status arguments follow the upstream stateCode parameter name; fixtures decide
which numeric status transitions to supply. There is no metadata inference or I/O.

Review traps: returning one shared response misses T2/T3; using the latest global
utility corrupts T5; consuming queues at completion rather than invocation fails T4.
