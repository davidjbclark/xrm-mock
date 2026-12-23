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

- [ ] `/test` in Contoso becomes `/Contoso/test`; the singular and plural aliases agree.
- [ ] Online/offline clients derive offline/network defaults from current state;
  explicit network state is independent and form factor is configurable, including zero.
- [ ] Seeded positive/negative/zero offsets and organisation trial/name data are returned;
  generated defaults are deterministic and injected objects remain intact.
- [ ] Saving a setting resolves and updates the reader; a queued failure rejects without
  changing it; options/history and outcome order remain local to the original context.
- [ ] Two local `WindowMock` facades retain their contexts after reinitialisation and
  leave an existing host `GetGlobalContext` untouched.
- [ ] Strict consumer, full build, generated-file comparison and packed consumer pass.

Compatibility: path order is a bug fix. Unknown settings return documented `null`
instead of `undefined`. Save options are recorded, but this fixture models one effective
value per setting rather than Dataverse solution/environment/app precedence.
No open questions. End-to-end implementation authorised by the scheduled task.
