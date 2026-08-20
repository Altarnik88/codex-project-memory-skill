import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

import {
  DISTRIBUTABLE_FILES,
  PUBLIC_DIAGRAM_FILES,
  SKILL_PREFIX,
  assertInventoryContract,
  assertNoUnexpectedPackageableExtras,
  assertNpmPackEqualsDistributable,
  inventoryFromGit,
  runNpmPackDryRun,
} from './package-inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = SKILL_PREFIX.slice(0, -1);

const auditedExact = new Map([
  [`${skill}/agents/openai.yaml`, '1e60123a00160e88029e3bbcb0d21c99f94751f79691e6dee01dd36b3767e2dd'],
  [`${skill}/assets/snapshot-v1.template.json`, 'dde6f2e219d08cfb8615d0bcaf743856b42331655d25eb5f30fb68cc2eab0e82'],
  [`${skill}/references/schema.md`, '65333ea3d61f35774cf17fc167d9204f7542d90628bc7a80611820c63996d1f5'],
  [`${skill}/references/security-workflow.md`, '0698b47ca4e78d0161d84773c872b7d717864b46490d15de5f887b028be5c8e8'],
  [`${skill}/references/snapshot-v1.schema.json`, '2bd9d144750d94bcee83ddf364d662c2ff93800f7d5e60eec26b356b0c6512fe'],
]);

export const EXPECTED_PACKAGE_SCRIPTS = Object.freeze({
  test: 'node .codex/skills/project-memory/scripts/test-project-memory.mjs',
  validate: 'node scripts/validate-package.mjs',
  'test:package': 'node scripts/test-package.mjs',
  'test:forward': 'node scripts/test-forward-acceptance.mjs',
  check: 'npm run validate && npm test && npm run test:package && npm run test:forward',
  'audit:dev': 'npm audit --audit-level=high',
});

const expectedFrontmatter = [
  '---',
  'name: project-memory',
  'description: Inspect, initialize, validate, diagnose, and checkpoint bounded, source-backed project continuity across fresh chats. Use at the start of nontrivial repository tasks to inspect durable goals, boundaries, active work, validation age, source drift, and Git drift; use at task close only when the coordinating agent must checkpoint material durable facts.',
  '---',
  '',
].join('\n');

const expectedAgentMetadata = [
  'interface:',
  '  display_name: "Project Memory"',
  '  short_description: "Inspect and checkpoint bounded project context"',
  '  default_prompt: "Use $project-memory to inspect, validate, and safely checkpoint bounded project context."',
  '',
].join('\n');

function fail(message) {
  console.error(`package validation failed: ${message}`);
  process.exit(1);
}

function readText(repoPath) {
  try {
    return readFileSync(path.join(root, ...repoPath.split('/')), 'utf8');
  } catch {
    fail(`unable to read required text file (${repoPath})`);
  }
}

function parseJson(repoPath) {
  try {
    return JSON.parse(readText(repoPath));
  } catch {
    fail(`invalid JSON (${repoPath})`);
  }
}

function sameJson(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function sha256File(repoPath) {
  const absolute = path.join(root, ...repoPath.split('/'));
  if (!statSync(absolute).isFile()) fail(`canonical payload entry is not a regular file (${repoPath})`);
  return createHash('sha256').update(readFileSync(absolute)).digest('hex');
}

export function validatePackage(repoRoot = root) {
  let inventory;
  try {
    inventory = inventoryFromGit(repoRoot);
    assertInventoryContract(inventory);
  } catch (error) {
    fail(error.message);
  }

  if (!readText(`${skill}/SKILL.md`).startsWith(expectedFrontmatter)) {
    fail('SKILL.md frontmatter is not the audited exact value');
  }
  if (readText(`${skill}/agents/openai.yaml`) !== expectedAgentMetadata) {
    fail('agents/openai.yaml is not the audited exact value');
  }

  for (const [repoPath, expectedHash] of auditedExact) {
    const actualHash = sha256File(repoPath);
    if (actualHash !== expectedHash) fail(`canonical skill payload differs from the audited source (${repoPath})`);
  }

  const packageJson = parseJson('package.json');
  const exactPackageKeys = [
    'name', 'version', 'private', 'description', 'type', 'license', 'repository', 'homepage',
    'bugs', 'packageManager', 'engines', 'files', 'scripts', 'devDependencies',
  ];
  if (Object.keys(packageJson).join('\0') !== exactPackageKeys.join('\0')) fail('package.json has unexpected metadata fields');
  if (packageJson.name !== 'codex-project-memory-skill' || packageJson.version !== '1.0.0') fail('package identity is invalid');
  if (packageJson.private !== true || packageJson.license !== 'MIT') fail('package publication/license boundary is invalid');
  const licenseText = readText('LICENSE').replaceAll('\r\n', '\n');
  if (!licenseText.startsWith('MIT License\n')
    || !licenseText.includes('Copyright (c) 2026 Altarnik88')
    || !licenseText.includes('Permission is hereby granted, free of charge')
    || !licenseText.includes('THE SOFTWARE IS PROVIDED "AS IS"')) {
    fail('LICENSE is not the canonical MIT text for Altarnik88');
  }
  if (!sameJson(packageJson.repository, {
    type: 'git',
    url: 'git+https://github.com/Altarnik88/codex-project-memory-skill.git',
  })) fail('repository metadata is invalid');
  if (packageJson.homepage !== 'https://github.com/Altarnik88/codex-project-memory-skill#readme') fail('homepage metadata is invalid');
  if (!sameJson(packageJson.bugs, { url: 'https://github.com/Altarnik88/codex-project-memory-skill/issues' })) fail('bugs metadata is invalid');
  if (packageJson.packageManager !== 'npm@11.17.0') fail('package manager metadata is invalid');
  if (packageJson.engines?.node !== '>=22 <25') fail('Node engine range is invalid');
  if (JSON.stringify(packageJson.files) !== JSON.stringify([...DISTRIBUTABLE_FILES])) {
    fail('package.json files[] is not the canonical DISTRIBUTABLE_FILES allowlist');
  }
  if (packageJson.files.includes('docs/assets') || DISTRIBUTABLE_FILES.includes('docs/assets')) {
    fail('docs/assets must not be a prefix allowlist entry');
  }
  for (const diagram of PUBLIC_DIAGRAM_FILES) {
    if (!packageJson.files.includes(diagram)) fail(`package.json files[] omitted a public diagram (${diagram})`);
  }
  const readme = readText('README.md');
  for (const diagram of PUBLIC_DIAGRAM_FILES) {
    if (!readme.includes(`](${diagram})`)) fail(`README is missing a pack-relative diagram reference (${diagram})`);
  }
  if (/project-memory-hero\.png|project-memory-architecture\.svg/.test(readme)) {
    fail('README still references retired diagram filenames');
  }
  if (!sameJson(packageJson.scripts, EXPECTED_PACKAGE_SCRIPTS)) fail('package scripts are invalid');
  if (!sameJson(packageJson.devDependencies, { ajv: '8.20.0' })) fail('development dependency set is invalid');
  const lifecycle = ['preinstall', 'install', 'postinstall', 'prepublish', 'prepare', 'prepack', 'postpack', 'prepublishOnly', 'publish', 'postpublish'];
  if (lifecycle.some((name) => Object.hasOwn(packageJson.scripts, name))) fail('lifecycle scripts are not allowed');

  const packageLock = parseJson('package-lock.json');
  if (!sameJson(Object.keys(packageLock), ['name', 'version', 'lockfileVersion', 'requires', 'packages'])) {
    fail('lockfile has unexpected top-level metadata');
  }
  if (packageLock.name !== packageJson.name || packageLock.version !== packageJson.version) fail('lockfile package identity is invalid');
  if (packageLock.lockfileVersion !== 3 || packageLock.requires !== true) fail('lockfile format is invalid');
  const expectedLockPackages = {
    '': {
      name: 'codex-project-memory-skill',
      version: '1.0.0',
      license: 'MIT',
      devDependencies: { ajv: '8.20.0' },
      engines: { node: '>=22 <25' },
    },
    'node_modules/ajv': {
      version: '8.20.0',
      resolved: 'https://registry.npmjs.org/ajv/-/ajv-8.20.0.tgz',
      integrity: 'sha512-Thbli+OlOj+iMPYFBVBfJ3OmCAnaSyNn4M1vz9T6Gka5Jt9ba/HIR56joy65tY6kx/FCF5VXNB819Y7/GUrBGA==',
      dev: true,
      license: 'MIT',
      dependencies: {
        'fast-deep-equal': '^3.1.3',
        'fast-uri': '^3.0.1',
        'json-schema-traverse': '^1.0.0',
        'require-from-string': '^2.0.2',
      },
      funding: { type: 'github', url: 'https://github.com/sponsors/epoberezkin' },
    },
    'node_modules/fast-deep-equal': {
      version: '3.1.3',
      resolved: 'https://registry.npmjs.org/fast-deep-equal/-/fast-deep-equal-3.1.3.tgz',
      integrity: 'sha512-f3qQ9oQy9j2AhBe/H9VC91wLmKBCCU/gDOnKNAYG5hswO7BLKj09Hc5HYNz9cGI++xlpDCIgDaitVs03ATR84Q==',
      dev: true,
      license: 'MIT',
    },
    'node_modules/fast-uri': {
      version: '3.1.5',
      resolved: 'https://registry.npmjs.org/fast-uri/-/fast-uri-3.1.5.tgz',
      integrity: 'sha512-gHwA1O9LDIcKunMKhObS/HimwtehO1nPUECKAu5TpKgaO19fcWEl4bliWe1jWxVFvIXztJjjQ4L8XQ1EU9f7Jw==',
      dev: true,
      funding: [
        { type: 'github', url: 'https://github.com/sponsors/fastify' },
        { type: 'opencollective', url: 'https://opencollective.com/fastify' },
      ],
      license: 'BSD-3-Clause',
    },
    'node_modules/json-schema-traverse': {
      version: '1.0.0',
      resolved: 'https://registry.npmjs.org/json-schema-traverse/-/json-schema-traverse-1.0.0.tgz',
      integrity: 'sha512-NM8/P9n3XjXhIZn1lLhkFaACTOURQXjWhV4BA/RnOv8xvgqtqpAX9IO4mRQxSx1Rlo4tqzeqb0sOlruaOy3dug==',
      dev: true,
      license: 'MIT',
    },
    'node_modules/require-from-string': {
      version: '2.0.2',
      resolved: 'https://registry.npmjs.org/require-from-string/-/require-from-string-2.0.2.tgz',
      integrity: 'sha512-Xf0nWe6RseziFMu+Ap9biiUbmplq6S9/p+7w7YXP/JBHhrUDDUhwa+vANyubuqfZWTveU//DYVGsDG7RKL/vEw==',
      dev: true,
      license: 'MIT',
      engines: { node: '>=0.10.0' },
    },
  };
  if (!sameJson(packageLock.packages, expectedLockPackages)) {
    fail('lockfile dependencies, metadata, URLs, integrity values, or licenses are outside the allowed set');
  }

  const schema = parseJson(`${skill}/references/snapshot-v1.schema.json`);
  if (schema.$schema !== 'http://json-schema.org/draft-07/schema#') fail('snapshot schema is not draft-07');
  const ajv = new Ajv({ allErrors: true, strict: true });
  let validate;
  try {
    validate = ajv.compile(schema);
  } catch {
    fail('snapshot schema could not be compiled as draft-07');
  }
  for (const repoPath of [
    `${skill}/assets/snapshot-v1.template.json`,
    'examples/snapshot.minimal.json',
    'examples/snapshot.source-backed.json',
  ]) {
    if (!validate(parseJson(repoPath))) fail(`snapshot does not satisfy the bundled schema (${repoPath})`);
  }

  const anchor = readText('examples/source-anchor.md').replaceAll('\r\n', '\n').replaceAll('\r', '\n');
  const anchorHash = createHash('sha256').update(anchor, 'utf8').digest('hex');
  const sourceExample = parseJson('examples/snapshot.source-backed.json');
  if (anchorHash !== '62af5258b065ded229d8519bc1e83f4e26e76dd7ce05af09ab3ac006e989c045') {
    fail('source-backed example anchor content is invalid');
  }
  if (sourceExample.sourceRefs?.length !== 1
    || sourceExample.sourceRefs[0].path !== 'examples/source-anchor.md'
    || sourceExample.sourceRefs[0].contentSha256 !== anchorHash) {
    fail('source-backed example does not match its committed anchor');
  }

  const ci = readText('.github/workflows/ci.yml');
  if (/uses:\s*[^\s]+@(?![a-f0-9]{40}(?:\s|$))/i.test(ci)) fail('CI actions must use full commit SHA pins');
  if (!ci.includes('persist-credentials: false') || !ci.includes('timeout-minutes: 15')) fail('CI hardening settings are missing');
  if (!ci.includes('npm ci --ignore-scripts') || !ci.includes('npm run audit:dev')) fail('CI install or audit boundary is missing');
  if (!ci.includes('npm run check') || !ci.includes('windows-latest') || !ci.includes('ubuntu-latest')) {
    fail('CI matrix or check command is missing');
  }
  if (!ci.includes('node: [22, 24]') && !ci.includes("node: ['22', '24']")) fail('CI Node matrix must include 22 and 24');
  if (!ci.includes('actions/setup-python@a26af69be951a213d495a4c3e4e4022e16d87065')) {
    fail('CI must pin setup-python for the local official-installer dest-exists smoke');
  }
  if (!ci.includes('openai/skills') || !ci.includes('49f948faa9258a0c61caceaf225e179651397431')) {
    fail('CI must provision a pinned local official-installer stub for dest-exists smoke on Windows and Ubuntu');
  }
  if (!ci.includes('dest-exists') || /REMOTE_INSTALL_VERIFIED|remote GitHub install proof/i.test(ci)) {
    fail('CI must label PKG-014 as local dest-exists smoke and must not claim remote GitHub install proof');
  }
  if (/npm publish|secrets:|telemetry|model download/i.test(ci)) fail('CI contains a forbidden publish, secret, or telemetry step');

  const genericLeakGuards = [
    /[A-Za-z]:[\\/](?:Users|Documents and Settings)[\\/][^\\/\s]+/i,
    /(?:^|[\s"'(=])\/(?:Users|home)\/[^/\\\s]+(?:[/\\]|$)/im,
    /https?:\/\/[^/\s:@]+:[^@\s/]+@/i,
    /"(?:resolved|version)"\s*:\s*"(?:file|link):/i,
  ];
  for (const repoPath of inventory.all) {
    const value = readText(repoPath);
    if (genericLeakGuards.some((pattern) => pattern.test(value))) {
      fail(`generic local-path, credentialed-URL, or local-dependency leakage detected (${repoPath})`);
    }
  }

  let allowlistedExtras;
  try {
    allowlistedExtras = assertNoUnexpectedPackageableExtras(repoRoot);
  } catch (error) {
    fail(error.message);
  }

  let pack;
  try {
    pack = runNpmPackDryRun(repoRoot);
    assertNpmPackEqualsDistributable(pack, inventory, allowlistedExtras);
  } catch (error) {
    fail(error.message);
  }

  return { inventory, pack };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { inventory, pack } = validatePackage(root);
  console.log(`package validation: ok (git ${inventory.all.length} files; skill ${inventory.skill.length}; repo-only ${inventory.repoOnly.length}; metadata ${inventory.repoMetadata.length}; npm-pack ${pack.files.length} files, not the Codex install artifact)`);
}
