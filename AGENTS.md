# Working on xrm-mock

**Before editing production code for a feature or fix, show a test failing for the expected reason.** Follow [test-first](.opencode/skills/test-first/SKILL.md) even without a slash command.

Read the nearby code and tests, then the relevant constitution sections on [architecture](.constitution/architecture.md), [TypeScript style](.constitution/coding_style.md) and [verification](.constitution/verification.md).

- For a feature, use a short [spec](.opencode/commands/spec.md). For a [bug](.opencode/commands/bugfix.md), the reproduction and regression test suffice.
- For a refactor, demonstrate the preserved behaviour before and after. For docs, check the changed claims, links and examples.
- For an end-to-end fix, show the failure and continue through verification. Respect requests to stop at a specific phase, such as `/bugfix test` or a [constitution check](.opencode/commands/constitution.md).
