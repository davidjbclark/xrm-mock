# Global context settings (#141)

Scope: correct organisation paths; preserve `isOnPremise` and add `isOnPremises`;
configure client form factor, connectivity and user offset; expose organisation
trial/name settings; save effective app settings with observable asynchronous
success/failure. Keep injected settings objects and the two-argument client constructor.

The context owns setting responses and history, the client owns device/network state,
and user/organisation mocks own their fixtures. The generator only wires defaults.
`WindowMock` already provides `GetGlobalContext`; document a local web resource facade
without installing or replacing a host global. No Dataverse or browser dependency.

Examples and tests:

- [x] `/test` in Contoso becomes `/Contoso/test`; the singular and plural aliases agree.
- [x] Online/offline clients derive offline/network defaults from current state;
  explicit network state is independent and form factor is configurable, including zero.
- [x] Seeded positive/negative/zero offsets and organisation trial/name data are returned;
  generated defaults are deterministic and injected objects remain intact.
- [x] Saving a setting resolves and updates the reader; a queued failure rejects without
  changing it; options/history and outcome order remain local to the original context.
- [x] Two local `WindowMock` facades retain their contexts after reinitialisation and
  leave an existing host `GetGlobalContext` untouched.
- [x] Strict consumer, full build, generated-file comparison and packed consumer pass.

Compatibility: path order is a bug fix. Unknown settings return documented `null`
instead of `undefined`. Save options are recorded, but this fixture models one effective
value per setting rather than Dataverse solution/environment/app precedence.
No open questions. End-to-end implementation authorised by the scheduled task.

Verification: the focused regression command first showed `/testContoso` instead of
`/Contoso/test`, four throwing stubs and `undefined` for an unknown setting. The
strict consumer first reported ten missing-API/fixture diagnostics. The identical
checks now pass. Fourteen added runtime tests cover the criteria; nearby suites pass.
Re-read #141 and architecture/style/verification guidance: ownership stays in mocks,
no runtime dependency or Dataverse access, retained aliases and injected identities.
Full build after incorporating #117 passes 566 tests in 82 suites, lint, source/test
checking, strict declarations and both module builds. Complete distribution check,
installed tarball strict consumer/runtime, all 152 embedded maps, deep imports and
executable AMD checks pass. Minor 3.23.0 to 3.24.0 for scoped fixtures and stub fixes.
