# Encoding helpers (#147)

Scope: expose EncodingMock on each generated Xrm and implement all five existing
Xrm.Encoding methods in Node without a DOM, runtime dependency or service call.
Direct XrmStaticMock construction continues to preserve an injected implementation.

The Client API reference names the operations without prescribing entity spelling.
This mock uses &amp;, &lt;, &gt; and &quot;, plus &#39; for HTML and &apos; for XML.
Text and attribute methods preserve Unicode and encode existing ampersands again.
Attribute methods also use numeric references for tab, LF and CR to preserve the
value in quoted attributes. These helpers model string encoding, not markup parsing.

Examples and owners:
1. Given a fresh form, Xrm.Encoding is a fresh EncodingMock (generator wiring).
2. Given `&<>"'`, each encoder returns the literal expected entities (EncodingMock).
3. Given existing entities, encoding escapes their ampersands once; decoding
   independently handles named and decimal/hexadecimal references once.
4. Given non-ASCII text, supplementary Unicode, whitespace or empty input,
   encoding preserves the string through one decode.
5. Unknown/malformed references remain literal. HTML numeric replacement rules
   and legacy named references follow the HTML Standard in text context.

No open questions. This is an additive implementation of existing API stubs;
the scoped release is minor. It does not promise a particular live client's
choice among equivalent entity spellings or act as an HTML sanitizer.

- [x] T1 Show literal encoder/decoder regressions on class and generated Xrm.
- [x] T2 Preserve injected implementations and initialization isolation in Node.
- [x] T3 Verify full build and strict consumer; CI also checks the installed tarball.

The focused command was `npm run test-no-cover -- --runTestsByPath
test/encoding/encoding.mock.test.ts --reporters=default --verbose`: 61 expected
failures (throwing stubs or undefined namespace), one injection preservation pass,
then all 62 passed with unchanged assertions. Stale Jest transforms required a
`--no-cache` run once. Full build after incorporating #135 passed 686 tests in
86 suites, lint, source/test checking, strict consumer and both module formats.
Additional CommonJS/AMD smoke checks decode all 2,231 WHATWG entity names through
generated namespaces and the exported class, as well as literal encoder outputs.

The entity data was fetched from `https://html.spec.whatwg.org/entities.json` on
2026-12-23, SHA256 `d741d877ac77c4194c4ad526b5b4a19aef8dfe411ab840a466891cdbb9f362e6`.
Regenerate with `node scripts/generate-html-entities.mjs path/to/entities.json`.
Its BSD-3-Clause notice travels in the generated source, CommonJS and AMD code.
The implementation adds no runtime dependency. Re-review against the issue and
architecture/style/verification guidance found no remaining deviation.

References: [Client API](https://learn.microsoft.com/en-us/power-apps/developer/model-driven-apps/clientapi/reference/xrm-encoding),
[named references](https://html.spec.whatwg.org/multipage/named-characters.html),
[numeric references](https://html.spec.whatwg.org/multipage/parsing.html#numeric-character-reference-end-state),
[XML attribute normalization](https://www.w3.org/TR/xml/#AVNormalize).
