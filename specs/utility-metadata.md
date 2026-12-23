# Utility metadata and process action fixtures

Scope: #134. UtilityMock owns four asynchronous in-memory operations. A typed
response per operation supports ordered predicate rules, one-off outcomes and a
persistent fallback through MockResponse. Predicates inspect all request arguments;
the first configured matching outcome wins. An unmatched request rejects with a
configuration error. Histories are recorded on delayed completion, as for lookupObjects.
No open questions; the automation authorizes implementation through release.

Examples and checks:

- [x] T1 Unconfigured metadata, transitions and actions reject asynchronously;
  the main form descriptor entry point exists.
- [x] T2 Two tables and different attribute requests return distinct metadata;
  default and explicit form IDs return distinct typed descriptors.
- [x] T3 Table/status rules return allowed or empty transitions; all four APIs
  deliver supplied errors through promise callbacks and record exact arguments.
- [x] T4 Action name and parameters select outputs. Concurrent calls reserve
  one-off outcomes before later fixture changes; reset and fallback are observable.
- [x] T5 Reinitialisation isolates rules and history, including pending requests;
  existing lookup fixtures and caller-supplied utilities remain usable.
- [x] T6 Strict package consumer, README example, full build, distribution check
  and installed package cover the new public surface.

Compatibility: supported Xrm typings omit getEntityMainFormDescriptor, so expose
the documented descriptor on UtilityMock without augmenting global Xrm types.
Keep invokeProcessAction generic and its existing dictionary parameter compatible.
Status arguments follow the upstream stateCode parameter name; fixtures decide
which numeric status transitions to supply. There is no metadata inference or I/O.

Review traps: returning one shared response misses T2/T3; using the latest global
utility corrupts T5; consuming queues at completion rather than invocation fails T4.

Evidence: the focused metadata suite first failed all four original regressions
(three synchronous throwing stubs and the missing method). The strict consumer
then failed TS2305/TS2339 for missing exports and fixtures, plus related callback
inference diagnostics. After adding the typed surface, it passed. Before the
runtime implementation, the expanded suite failed 17 cases on the throwing
operation/rule stubs, with the entry-point existence test passing. The identical
focused command now passes all 18 tests. No assertions were weakened.

Final review checked #134, the Microsoft API references and the architecture,
TypeScript style and verification guidance. No deviations found. Full build passed
751 tests in 91 suites, lint and source/test/strict consumer checking, CommonJS
and AMD. Complete generated-distribution check passed. An installed tarball passed
the strict consumer using TypeScript 4.9.5 / Xrm 9.0.85, all 156 embedded maps,
deep imports, comprehensive Utility smoke in both formats and the README example.
The nested local consumer uses `--types xrm` to exclude unrelated ancestor Jest
and Node types; CI uses its existing separate temporary consumer directory.
After merging the new compiler/style gates from main, the full build also passed
the strict baseline check with 329 existing diagnostics and no additions or suppressions.

Release: 3.30.0 to 3.31.0, a small additive fixture change. Existing interactive
Utility fixtures keep their contracts. No runtime dependencies were added.
