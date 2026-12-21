# Utility dialogs and page information (#130)

`UtilityMock` owns the responses, call history, progress message and fixtures for one form.
The generator supplies the form's record for the default page context. Lookup controls
and live resource loading are outside this change. No open questions remain.

1. A lookup returns the configured single or multiple selections. Cancellation resolves
   with an empty array. Failed lookups reject and still record their options.
2. A form script can read the page, Learning Path attribute and resource strings.
   Two resources can supply different translations for the same key.
3. Showing progress again changes the message. Closing twice or closing in a
   `finally` block after a rejected lookup leaves the indicator closed.
4. Refreshing a parent grid records the reference. Starting a new form leaves
   the original utility intact and starts with fresh fixtures and history.

- [ ] T1 Exercise lookup outcomes and call order through `Xrm.Utility` (AC1).
- [ ] T2 Read configured values and check missing resources and keys (AC2).
- [ ] T3 Check updates and cleanup after failure (AC3).
- [ ] T4 Check record references and isolation between forms (AC4).
- [ ] T5 Use the published types from the strict consumer (AC1–4).
