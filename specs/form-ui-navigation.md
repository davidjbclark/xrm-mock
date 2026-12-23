# Form selection and observable UI commands (#135)

Scope: correct selector defaults, keep form type independent, expose an empty
navigation collection, seed viewport dimensions, and record UI commands in memory.
Navigation response rules and asynchronous history stay owned by NavigationStaticMock.
No browser navigation, record creation or runtime dependencies are introduced.

1. Given zero or one form, getCurrentItem returns null; with multiple forms it
   returns the flagged form or null. Form type still comes from the current/only
   form, then an explicit UI fixture, then Undefined (0). Visibility stays independent.
2. Given a form item or UI, navigate/close increment their own call counters and
   refreshRibbon records each supplied optional boolean. Neither command changes
   the selected form, data, visibility or a later initialisation.
3. Given seeded dimensions, getters return them, including zero. Defaults are zero.
   setFormEntityName exposes the latest label. Supplied navigation retains identity.
4. Unconfigured error dialogs, main forms and inline/ordinary dialog navigation
   complete with undefined. Quick-create openForm and create-mode entity dialogs
   return an empty savedEntityReference list (no simulated save). Explicit fixtures
   supply saved references, custom replies and rejections using existing queues.

The automation request authorizes the complete test-first implementation and release.
No open questions. This is a small additive fix with documented default corrections.

- [ ] Selector/form type and visibility regressions
- [ ] Generated and directly constructed UI commands, seeds and isolation
- [ ] Navigation defaults, configured replies, failures and asynchronous history
- [ ] Strict consumer, full build, distribution and packed/public package verification

References: [selector](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-ui-formselector),
[UI](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/formcontext-ui),
[openForm](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-navigation/openform),
[navigateTo](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-navigation/navigateto),
[openErrorDialog](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-navigation/openerrordialog).
