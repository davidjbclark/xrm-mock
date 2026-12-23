# Generated distribution and source maps

Keep the current workflow: edit `src`, regenerate with `npm run build`, and commit
the resulting `dist` changes. `build` remains ignored and is regenerated for npm.
Tracking `dist` adds generated review noise and creates a risk of stale outputs,
but preserves CommonJS, declaration and deep-import entry points when installing
directly from Git, without requiring a consumer to install our development tools.
Removing it would need an explicit decision about Git installs and build hooks.

## Available sources in installed packages

For #120, npm pack measurements on the Windows 3.20.0 working snapshot before LF
normalisation, release and documentation edits were:

| Variant | Compressed bytes | Unpacked bytes |
| --- | ---: | ---: |
| Existing maps, unavailable sources | 204,409 | 1,196,823 |
| Existing maps plus `src` in the package | 244,509 | 1,445,963 |
| Sources embedded in every map | 298,855 | 1,726,333 |

The source-file variant was made from the same generated output with embedded
content removed, adding `src` to the files list. Embedding adds about 94 KB
compressed over the baseline (46%), versus about 40 KB (20%) for separate sources.
It duplicates source text between the individual CommonJS maps and the AMD map.
Choose embedding despite that cost: each map is self-contained, remains usable
when copied with its JavaScript, and does not depend on matching relative source
paths or packing a second source tree. Neither public JavaScript behaviour nor
declaration signatures change; this is a minor release.

CI installs the exact tarball in a separate consumer directory, compiles the
strict consumer (including a declaration deep import), and checks every map for
embedded text. It also loads CommonJS and a deep JavaScript import, registers the
AMD modules in an isolated context and initialises its exported generator. The
Node 24 tarball that passes these checks remains the artifact published by CI.

## Complete output verification

`npm run check:dist` independently emits both formats into an empty temporary
tree. It uses the normal compiler output paths in map metadata and redirects the
compiler's writes, so temporary-directory names never affect comparisons. Source
files use LF in `.gitattributes` so embedded text also matches across platforms. It
applies the same Xrm declaration-reference step to the temporary CommonJS output.
It compares every filename and byte against `dist` and `build`, compares the
entire expected `dist` list against Git, and checks for tracked content drift.
This catches missing outputs, untracked new outputs, outdated contents and stale
outputs left after deleting a source. It never cleans the contributor's outputs.

The distribution Jest tests exercise equal trees and extra, missing and outdated
files in nested temporary fixtures. They also check the CI connection and source
content. The full CI matrix runs this check after building and before packing.
