#!/bin/bash
# (LF line endings are required; see .gitattributes)
# Bundle the dev branch for the cloud session to push (the PC VM cannot reach GitHub). Same method as TFWR.
cd "$(dirname "$0")/../.." || exit 1
mkdir -p tools/runner/xfer
git bundle create tools/runner/xfer/dev.bundle dev 2>&1 | tail -1
git log --oneline -1 dev
