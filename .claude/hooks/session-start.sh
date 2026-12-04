#!/bin/bash
# Ensures the project's required Node version (from .node-version) is
# installed and first on PATH in Claude Code web sandbox sessions, which
# provision an older Node. Tests fail on the sandbox default with
# `bytes.toBase64 is not a function` - see CLAUDE.md "Running".
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# the sandbox's global git identity is Claude <noreply@anthropic.com> - commits
# must be authored and committed as Jim (see CLAUDE.md "Agents")
git -C "${CLAUDE_PROJECT_DIR}" config user.name "Jim Higson"
git -C "${CLAUDE_PROJECT_DIR}" config user.email "jim@blockstack.ing"
echo "export GIT_AUTHOR_NAME=\"Jim Higson\" GIT_AUTHOR_EMAIL=\"jim@blockstack.ing\" GIT_COMMITTER_NAME=\"Jim Higson\" GIT_COMMITTER_EMAIL=\"jim@blockstack.ing\"" >> "$CLAUDE_ENV_FILE"

requiredVersion="$(tr -d '[:space:]' <"${CLAUDE_PROJECT_DIR}/.node-version")"

# resolve the newest release matching that version - a full version, or a
# major/minor prefix (index.json is ordered newest-first)
nodeVersion="$(curl -sSL https://nodejs.org/dist/index.json |
  grep -oE "\"v${requiredVersion//./\\.}(\.[0-9]+)*\"" | head -1 | tr -d '"')"

if [ -z "${nodeVersion}" ]; then
  echo "could not resolve a Node v${requiredVersion} release from nodejs.org" >&2
  exit 1
fi

installDir="/opt/node-${nodeVersion}"

if [ ! -x "${installDir}/bin/node" ]; then
  tmpTar="$(mktemp --suffix=.tar.xz)"
  curl -sSL -o "${tmpTar}" "https://nodejs.org/dist/${nodeVersion}/node-${nodeVersion}-linux-x64.tar.xz"
  mkdir -p "${installDir}"
  tar xf "${tmpTar}" -C "${installDir}" --strip-components=1
  rm -f "${tmpTar}"
fi

"${installDir}/bin/node" --version

echo "export PATH=\"${installDir}/bin:\$PATH\"" >> "$CLAUDE_ENV_FILE"
