---
name: hf-kernels
description: Discover and use kernels from Hugging Face kernels-community in Python projects. Use when selecting, loading, or troubleshooting GPU/CPU kernels from the Hugging Face Kernel Hub.
---
<!-- Generated from plugin/skills/hf-kernels/SKILL.md. Edit the source, not this copy. -->

# Hugging Face Kernels Community

Use the Kernel Hub to load a compatible kernel into the current Python project. The upstream repository at https://github.com/huggingface/kernels-community.git contains native kernel sources; it is not itself a Claude plugin, a general-purpose binary package, or a service to deploy.

## Check compatibility first

1. Inspect the project's Python, PyTorch, accelerator backend, device, and driver versions before recommending a kernel. Never infer hardware compatibility from the model or repository name.
2. Find the exact kernel repository ID and API version in the upstream kernel's `build.toml`; check its `CARD.md`, `README.md`, and the current Kernel Hub documentation for supported backends and requirements.
3. Confirm the selected kernel's license and whether a compatible prebuilt variant exists. Do not copy upstream source into claude-mem or present an unbuilt source checkout as an installed kernel.

The upstream `activation/build.toml` currently identifies `kernels-community/activation` at API version `2`. Use that only when the user's target environment supports one of its published backends:

```python
import kernels

activation = kernels.get_kernel("kernels-community/activation", version=2)
```

For other kernels, replace the repository ID and version only with values verified from that kernel's current `build.toml`. Follow the upstream test convention and load kernels with `kernels.get_kernel`, not by importing a source-tree module directly.

## Install and run safely

- Treat dependency installation, downloads, compilation, and code execution as changes: inspect the existing environment first and get the user's approval before performing them.
- Prefer compatible prebuilt Kernel Hub variants. Do not run upstream build scripts, install GPU toolchains, or compile native code without explicit approval and a reviewed requirement.
- Keep dependency and kernel versions explicit. Report the exact selected repository ID, API version, backend, and any compatibility evidence; never claim the kernel is active until a real import/load check succeeds.
- Surface missing prebuilt variants, unsupported hardware, or driver mismatches as blockers; do not silently substitute a different kernel.

## Keep integrations current

Kernel source and published variants remain maintained by Hugging Face in the Kernel Hub. Re-check the upstream metadata and current Hub documentation when choosing a kernel rather than cloning or vendoring the full source repository. The `hf-kernels` skill is distributed from `plugin/skills/hf-kernels/SKILL.md`; run `npm run sync:hf-kernels` to update its generated Cursor, Grok Bot, and Cowork copies, or `npm run build` to sync it as part of the normal build. On Windows, run `pwsh -NoProfile -File scripts/Sync-HfKernelsSkill.ps1`.
