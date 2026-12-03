#!/bin/bash
# (LF line endings are required; see .gitattributes)
# git from the device shell on the PC copy: Windows line endings + project author. usage: bash tools/runner/g.sh <git args>
cd "$(dirname "$0")/../.." && exec git -c core.autocrlf=true -c user.name=paulohsandrade -c user.email=paulohsandrade@users.noreply.github.com "$@"
