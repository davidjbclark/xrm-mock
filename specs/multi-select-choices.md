# Single and multi-select choices (#129)

The choice mocks own their options and selections. The generators connect each
column to its controls. Attribute snapshots track saved and refreshed values.
No open questions remain.

1. An empty single choice returns null text. Selecting zero, clearing and
   selecting another option returns the right labels without losing options.
2. A Choices column and its control expose the available options. A selection
   of two numbers returns the corresponding option objects in selection order.
   Removing a missing value leaves both lists intact.
3. Changing one of two values makes the form dirty. Saving and refreshing
   restores the saved selection, including an empty selection. The original
   selection and earlier results stay independent of subsequent changes.
4. A strict package consumer can use both generators with Xrm types.

- [x] T1 The [choice tests](../test/xrm-mock-generator/choices.test.ts) reproduced
  a TypeError reading text before selection and after clearing zero. Both pass (AC1).
- [x] T2 The generators lacked both multi-select methods. Control binding,
  selection order and unknown-value removal pass. The [strict consumer](../test/consumer/consumer.ts)
  now accepts both generators and null single-choice inputs. The packed
  consumer exposed a single-choice control collection in `@types/xrm` 9.0.85.
  The mock keeps its typed lookups while satisfying that older declaration.
  The same consumer now passes with TypeScript 4.9.5 and 5.9.3 (AC2, AC4).
- [x] T3 A same-length edit stayed clean and refresh returned empty objects.
  Numeric selections now survive save and refresh. Clearing a required field
  initially allowed a save. It now blocks submission until a value is selected.
  Cleared fields use the same empty XML element as other columns (AC3).

All seven choice tests and the full build passed (484 tests in 76 suites).
