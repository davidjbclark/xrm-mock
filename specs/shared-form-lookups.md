# Shared form lookups and attribute wiring (#119)

This refactor preserves observable behavior. Both `FormContextMock` and
`PageMock` delegate collection dispatch to `formcontext/lookup.ts`, retaining
their public methods and overloads. The page still holds the supplied context
and shares the form's data and UI. No owner binding changes are required.

Attribute lookups distinguish omitted arguments from explicit `undefined` or
`null`, and reject empty names. Control lookups return the collection for omitted,
`undefined` or `null` arguments and accept empty names as missing lookups. These
existing differences remain intentional compatibility constraints for this change.

The attribute generator passes typed callbacks to the association helper instead
of selecting a control method through `any`. It still mutates supplied control
fixtures, registers the attribute before controls, assigns default names in order
and throws on explicit duplicate names without rolling back earlier registrations.
The two unused private attribute builders are removed. The exported `CreateMethods`
type and all existing deep-import paths remain available.

Validation:

- Before production edits, the shared form suite and seven-factory characterization
  suite passed all 75 tests. The identical command passes after the refactor.
- A deliberately substituted date factory for a boolean attribute produced TS2769
  for incompatible attribute types. Restoring the correct factory compiles.
- The strict consumer covers deep imports of both form classes and both generators,
  direct construction, named/indexed lookups, predicates and generic array overloads.
  Existing missing-item checks continue to require null guards.
- Full builds and isolated installed-package checks cover the generator suites,
  CommonJS, declarations, deep imports and executable AMD.

The release uses a minor bump because this is a scoped internal refactor with no
intentional public behavior or signature changes.
