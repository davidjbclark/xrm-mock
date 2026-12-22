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

- [ ] T1 Reproduce and fix empty single-choice text (AC1).
- [ ] T2 Generate a multi-select attribute and control (AC2, AC4).
- [ ] T3 Check saved, refreshed and empty selections (AC3).
