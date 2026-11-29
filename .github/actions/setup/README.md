# Shared website CI setup

This is the versioned reference implementation. Call from another repository
only after the relevant package-manager and runtime combination has been tested;
pin the full reviewed commit SHA. Do not track main or copy project secrets.
The action does not choose a runner, build owner or deployment target.

Defaults preserve the reference site's pnpm 9 / Node 22 setup, including the
latest patch requirement of Astro. For npm, pass manager: npm and the site's
Node version; for a pnpm packageManager declaration pass pnpm-version: ''.
Set check-latest: 'false' if the project uses an exact, validated runtime.
Use install: 'false' and cache: 'false' for dependency-free scripts.
Supply cache-dependency-path for a non-default monorepo lockfile location.

Run existing validation gates on each adopting repository. Do not remove
local wrappers or named checks until the replacement has been verified.
