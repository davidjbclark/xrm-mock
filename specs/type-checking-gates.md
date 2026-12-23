# Type checking gates

Enforce existing compiler and style guidance in the build. Keep strict diagnostics from increasing while existing nullability and overload problems are migrated.

1. Given code with an implicit `this`, unsafe bind, fallthrough, or incomplete return, compilation fails.
2. Given a definite-assignment assertion or non-relative production import, lint fails.
3. Given a new strict diagnostic, the strict baseline check fails. Removing a diagnostic is allowed.
