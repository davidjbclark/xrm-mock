# CI test cost (#117)

The Node 22, 24 and 26 matrix previously ran the full build, including coverage
and lint, three times. CI now compiles both module formats and checks source,
test and consumer types on every version using `build:ci`. Node 24 runs lint
and the complete coverage suite with `--randomize --seed=31`; Node 22 and 26
run the same complete suite without coverage. The full local `build` is retained.
Distribution comparisons, isolated packed consumers and the tested Node 24
release artifact remain in the matrix. There are no library API or output changes.

## Test-first evidence

Before the workflow and launch changes, this command ran seven tests with three
expected failures: coverage scheduled on all three versions, no shuffle, and the
debugger missing the active-file argument. Four preservation checks passed.

```sh
npm run test-no-cover -- --runTestsByPath test/ci/test-scheduling.test.ts --reporters=default --verbose
```

The identical command passed all seven after the change. The test expands npm
scripts and evaluates the matrix's command conditions to detect duplicate
coverage or lint even if moved into another npm script. The existing transitive
`js-yaml` parser is declared as a direct development dependency for reading the
workflow; no runtime dependency was added.

The full local build passed 552 tests in 80 suites. Running the actual debugger
arguments on `test/xrm-mock-generator/attribute.test.ts` passed exactly one suite
and 20 tests. Focused and watch commands are in the README.

## Equivalent CI comparison

On 2026-12-23, two push workflows tested commit
`f446b8a8925da64078980bfbbc1202857d31083e` on `ubuntu-latest`, with the same
lockfile, Node/TypeScript/Xrm matrix, four Jest workers, distribution checker
and packed consumers. A temporary baseline workflow expanded the original full
build on every Node version; the normal workflow used the revised schedule.
Both wrote Jest JSON reports and uploaded them. The temporary workflow was
removed before merging this fix.

| Measure | [Original schedule](https://github.com/davidjbclark/xrm-mock/actions/runs/51418113306) | [Revised schedule](https://github.com/davidjbclark/xrm-mock/actions/runs/51418113112) |
| --- | ---: | ---: |
| Node 22 build job | 88 s | 44 s |
| Node 24 build job | 50 s | 72 s |
| Node 26 build job | 58 s | 26 s |
| Total build runner time | 196 s | 142 s |
| Elapsed workflow time | 95 s | 83 s |

Runner time sums each build job's `completed_at - started_at`, including setup,
installation and post steps. Workflow elapsed time is `updated_at - created_at`
on the completed run, including queue time. Branch runs skip release checking
and publishing. The observed reductions were 28% runner time and 13% elapsed
time. This is one paired observation, not a performance guarantee: the Node 24
job itself was slower, and hosted runner and registry timings vary.

All six downloaded reports passed: 80 suites and 552 tests each, zero pending
tests. Comparing sorted `(suite filename, full test name)` pairs confirmed
identical test cases across both schedules and all three versions, including
the shuffled Node 24 run. Test report artifacts are retained for seven days.

## Review and release

Rechecked all four issue criteria and the architecture, TypeScript style and
verification guidance. The library, declarations, deep imports, CommonJS and
AMD implementation remain unchanged; generated distribution verification passes.
This is a small build/tooling fix and uses a minor version bump.
