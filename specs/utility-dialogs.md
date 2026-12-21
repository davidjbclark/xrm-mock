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

- [x] T1 Exercise lookup outcomes and call order through `Xrm.Utility` (AC1).
- [x] T2 Read configured values and check missing resources and keys (AC2).
- [x] T3 Check updates and cleanup after failure (AC3).
- [x] T4 Check record references and isolation between forms (AC4).
- [x] T5 Use the published types from the strict consumer (AC1–4).

The [utility tests](../test/xrm-mock-generator/utility.test.ts) initially hit
`Method not implemented.` in each of the seven methods. A further test caught
an explicitly supplied context picking up a different form's record. All 11
tests now pass. The [strict consumer](../test/consumer/consumer.ts) initially
reported seven missing properties (TS2339 and TS2551). It now compiles and
runs against the packed module. The full build passed all 477 tests.
