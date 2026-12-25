#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const sourcePath = path.join(rootDir, 'plugin', 'skills', 'hf-kernels', 'SKILL.md');
const destinations = [
  'claude-mem-cursor/skills/hf-kernels/SKILL.md',
  'claude-mem-grok-bot/skills/hf-kernels/SKILL.md',
  'cowork/skills/hf-kernels/SKILL.md',
].map((relativePath) => path.join(rootDir, relativePath));
const generatedMarker =
  '<!-- Generated from plugin/skills/hf-kernels/SKILL.md. Edit the source, not this copy. -->';

function main() {
  const [mode, ...extraArgs] = process.argv.slice(2);
  if (extraArgs.length > 0 || !['--sync', '--check'].includes(mode)) {
    throw new Error('Usage: node scripts/sync-hf-kernels-skill.cjs --sync|--check');
  }
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing canonical skill: ${sourcePath}`);
  }

  const source = fs.readFileSync(sourcePath, 'utf8');
  const frontmatterEnd = source.indexOf('\n---\n', 4);
  if (!source.startsWith('---\n') || frontmatterEnd < 0) {
    throw new Error(`Canonical skill has invalid frontmatter: ${sourcePath}`);
  }
  const insertionPoint = frontmatterEnd + '\n---'.length;
  const expected =
    source.slice(0, insertionPoint) +
    `\n${generatedMarker}` +
    source.slice(insertionPoint);
  const outOfSync = [];

  for (const destination of destinations) {
    const exists = fs.existsSync(destination);
    const current = exists ? fs.readFileSync(destination, 'utf8') : null;

    if (mode === '--check') {
      if (current !== expected) outOfSync.push(path.relative(rootDir, destination));
      continue;
    }

    if (exists && current !== expected && !current.includes(generatedMarker)) {
      throw new Error(
        `Refusing to overwrite a non-generated skill: ${path.relative(rootDir, destination)}`,
      );
    }
    if (current === expected) continue;

    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, expected);
    console.log(`Synced ${path.relative(rootDir, destination)}`);
  }

  if (outOfSync.length > 0) {
    throw new Error(`Skills are missing or out of sync:\n${outOfSync.join('\n')}`);
  }
  if (mode === '--check') console.log('All Hugging Face kernel skills are synchronized.');
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
