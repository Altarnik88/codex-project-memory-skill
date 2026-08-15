import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = '.codex/skills/project-memory';

const canonicalHashes = new Map([
  [`${skill}/SKILL.md`, '3be7f13674c523178b97d7490cce23be08ea155eb35db17943aeed6e938f28bc'],
  [`${skill}/agents/openai.yaml`, '1e60123a00160e88029e3bbcb0d21c99f94751f79691e6dee01dd36b3767e2dd'],
  [`${skill}/assets/snapshot-v1.template.json`, 'dde6f2e219d08cfb8615d0bcaf743856b42331655d25eb5f30fb68cc2eab0e82'],
  [`${skill}/references/schema.md`, '65333ea3d61f35774cf17fc167d9204f7542d90628bc7a80611820c63996d1f5'],
  [`${skill}/references/security-workflow.md`, '0698b47ca4e78d0161d84773c872b7d717864b46490d15de5f887b028be5c8e8'],
  [`${skill}/references/snapshot-v1.schema.json`, '2bd9d144750d94bcee83ddf364d662c2ff93800f7d5e60eec26b356b0c6512fe'],
  [`${skill}/scripts/project-memory.mjs`, '8538320f6dbaad43498b4f1d6739aa4e20310cb7bdf761d50013d3bd87fcad31'],
  [`${skill}/scripts/test-project-memory.mjs`, '52ed240ed8f1f7e1bc160ae334446657e12b8b033fd3ae86998c0b11d9b9569c'],
]);

const expectedFiles = new Set([
  '.gitattributes',
  '.github/workflows/ci.yml',
  '.gitignore',
  'AGENTS.md',
  'README.md',
  'SECURITY.md',
  'examples/AGENTS.snippet.md',
  'examples/snapshot.minimal.json',
  'examples/snapshot.source-backed.json',
  'examples/source-anchor.md',
  'package-lock.json',
  'package.json',
  'scripts/validate-package.mjs',
  ...canonicalHashes.keys(),
]);

function fail(message) {
  console.error(`package validation failed: ${message}`);
  process.exit(1);
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function listFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) fail(`symbolic links are not allowed (${relative(absolute)})`);
    if (entry.isDirectory()) files.push(...listFiles(absolute));
    else if (entry.isFile()) files.push(relative(absolute));
    else fail(`unsupported filesystem entry (${relative(absolute)})`);
  }
  return files.sort();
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

const actualFiles = listFiles(root);
const missing = [...expectedFiles].filter((file) => !actualFiles.includes(file));
const unexpected = actualFiles.filter((file) => !expectedFiles.has(file));
if (missing.length) fail(`required package files are missing (${missing.join(', ')})`);
if (unexpected.length) fail(`unexpected package files are present (${unexpected.join(', ')})`);

const runtimeStore = path.join(root, '.codex', 'project-memory');
if (existsSync(runtimeStore)) fail('runtime project-memory store must not be packaged');

for (const [repoPath, expectedHash] of canonicalHashes) {
  const absolute = path.join(root, ...repoPath.split('/'));
  if (!statSync(absolute).isFile()) fail(`canonical payload entry is not a regular file (${repoPath})`);
  const actualHash = createHash('sha256').update(readFileSync(absolute)).digest('hex');
  if (actualHash !== expectedHash) fail(`canonical skill payload differs from the audited source (${repoPath})`);
}

const expectedFrontmatter = [
  '---',
  'name: project-memory',
  'description: Inspect, initialize, validate, diagnose, and checkpoint bounded, source-backed project continuity across fresh chats. Use at the start of nontrivial repository tasks to inspect durable goals, boundaries, active work, validation age, source drift, and Git drift; use at task close only when the coordinating agent must checkpoint material durable facts.',
  '---',
  '',
].join('\n');
if (!readText(`${skill}/SKILL.md`).startsWith(expectedFrontmatter)) {
  fail('SKILL.md frontmatter is not the audited exact value');
}

const expectedAgentMetadata = [
  'interface:',
  '  display_name: "Project Memory"',
  '  short_description: "Inspect and checkpoint bounded project context"',
  '  default_prompt: "Use $project-memory to inspect, validate, and safely checkpoint bounded project context."',
  '',
].join('\n');
if (readText(`${skill}/agents/openai.yaml`) !== expectedAgentMetadata) {
  fail('agents/openai.yaml is not the audited exact value');
}

const packageJson = parseJson('package.json');
const exactPackageKeys = [
  'name', 'version', 'private', 'description', 'type', 'license', 'repository', 'homepage',
  'bugs', 'packageManager', 'engines', 'scripts', 'devDependencies',
];
if (Object.keys(packageJson).join('\0') !== exactPackageKeys.join('\0')) fail('package.json has unexpected metadata fields');
if (packageJson.name !== 'codex-project-memory-skill' || packageJson.version !== '1.0.0') fail('package identity is invalid');
if (packageJson.private !== true || packageJson.license !== 'UNLICENSED') fail('package publication/license boundary is invalid');
if (!sameJson(packageJson.repository, {
  type: 'git',
  url: 'git+https://github.com/Altarnik88/codex-project-memory-skill.git',
})) fail('repository metadata is invalid');
if (packageJson.homepage !== 'https://github.com/Altarnik88/codex-project-memory-skill#readme') fail('homepage metadata is invalid');
if (!sameJson(packageJson.bugs, { url: 'https://github.com/Altarnik88/codex-project-memory-skill/issues' })) fail('bugs metadata is invalid');
if (packageJson.packageManager !== 'npm@11.17.0') fail('package manager metadata is invalid');
if (packageJson.engines?.node !== '>=22 <25') fail('Node engine range is invalid');
if (!sameJson(packageJson.scripts, {
  test: 'node .codex/skills/project-memory/scripts/test-project-memory.mjs',
  validate: 'node scripts/validate-package.mjs',
  check: 'npm run validate && npm test',
  'audit:dev': 'npm audit --audit-level=high',
})) fail('package scripts are invalid');
if (!sameJson(packageJson.devDependencies, { ajv: '8.20.0' })) fail('development dependency set is invalid');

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
    license: 'UNLICENSED',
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

const genericLeakGuards = [
  /[A-Za-z]:[\\/](?:Users|Documents and Settings)[\\/][^\\/\s]+/i,
  /(?:^|[\s"'(=])\/(?:Users|home)\/[^/\\\s]+(?:[/\\]|$)/im,
  /https?:\/\/[^/\s:@]+:[^@\s/]+@/i,
  /"(?:resolved|version)"\s*:\s*"(?:file|link):/i,
];
for (const repoPath of actualFiles) {
  const value = readText(repoPath);
  if (genericLeakGuards.some((pattern) => pattern.test(value))) {
    fail(`generic local-path, credentialed-URL, or local-dependency leakage detected (${repoPath})`);
  }
}

console.log(`package validation: ok (${actualFiles.length} files; canonical skill payload verified)`);
