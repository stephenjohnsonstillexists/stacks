---
name: stacks-install-artifacts
description: >-
  Guidelines and templates for authoring auditable install guidance in Stacks
  across Easy, Recommended, and Secure modes. Use when adding install snippets,
  Docker Compose templates, or project/stack deployment instructions.
---

# Stacks Install Artifacts

Stacks is a discovery, guidance, and orchestration helper, **not** a package manager. Every install artifact must be transparent, auditable, and safe.

## Rules
1. **Never hide commands**: Users must always see the exact Docker Compose YAML, shell commands, or manual steps before running anything.
2. **Three Install Modes** (include only the modes that genuinely fit the tool):
   - `easy`: Fastest guided path (for example, a single `docker compose up -d` or official one-liner when trustworthy).
   - `recommended`: Balanced production-ready setup with pinned image tags, explicit volumes, and clear config notes.
   - `secure`: Least-privilege setup (non-root user, read-only rootfs where possible, localhost-only port binding, no `curl | bash` without verification, manual checksum/build steps).
3. **Honest Fallback**: If a project does not support simple one-click installation, provide `manual` instructions only. Never fabricate fake one-click installers.
4. **No Secrets**: Use placeholder env vars (`CHANGE_ME`, `${API_KEY}`) and document where users should store them.
5. **Hardware & Platform Notes**: Note architecture constraints (`x86_64`, `arm64`), GPU requirements (NVIDIA/AMD/Intel Arc/CPU-only), and OS compatibility (`Linux`, `macOS`, `Windows`, `Docker`).
