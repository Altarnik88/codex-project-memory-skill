import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DISTRIBUTABLE_FILES,
  FORWARD_SKILL_ALLOWLIST,
  REQUIRED_SKILL_FILES,
  RUNTIME_STORE_PREFIX,
  SKILL_PREFIX,
  assertInventoryContract,
  assertNoUnexpectedPackageableExtras,
  assertNpmPackEqualsDistributable,
  assertNpmPackIsNotSkillArtifact,
  assertNpmPackPurity,
  assertPortableGitPath,
  assertSkillsDest,
  assertTempCodexHome,
  assertUninstallDest,
  buildInventory,
  classifyGitPath,
  expectedNpmPackFiles,
  inventoryFromGit,
  listGitIndex,
  matchesDistributableAllowlist,
  parseNpmPackJson,
  runNpmPackDryRun,
} from './package-inventory.mjs';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function git(root, args) {
  execFileSync('git', ['-C', root, ...args], { stdio: 'ignore', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
}

function makeGitRepo(label) {
  const root = mkdtempSync(path.join(os.tmpdir(), `pm-pkg-${label}-`));
  git(root, ['init', '-q']);
  git(root, ['config', 'user.name', 'Package Test']);
  git(root, ['config', 'user.email', 'package-test@example.invalid']);
  return root;
}

function writeTracked(root, repoPath, body) {
  const absolute = path.join(root, ...repoPath.split('/'));
  mkdirSync(path.dirname(absolute), { recursive: true });
  writeFileSync(absolute, body);
  git(root, ['add', '--', repoPath]);
}

export const CASES = [
  {
    id: 'PKG-001-classify-three-sets',
    run() {
      assert.equal(classifyGitPath(`${SKILL_PREFIX}SKILL.md`), 'skill');
      assert.equal(classifyGitPath(`${SKILL_PREFIX}scripts/tests/core/v3-e2e.test.mjs`), 'skill');
      assert.equal(classifyGitPath('.autopilot/state.js'), 'repo-only');
      assert.equal(classifyGitPath('docs/research/graphify-upstream-compatibility-v0.9.45.md'), 'repo-only');
      assert.equal(classifyGitPath('package.json'), 'repo-metadata');
      assert.equal(classifyGitPath('LICENSE'), 'repo-metadata');
      assert.equal(classifyGitPath('docs/assets/project-memory-system.svg'), 'unclassified');
      assert.equal(classifyGitPath('docs/assets/project-memory-lifecycle.svg'), 'unclassified');
      assert.equal(classifyGitPath('docs/assets/project-memory-wave.svg'), 'unclassified');
      assert.equal(classifyGitPath('scripts/validate-package.mjs'), 'repo-metadata');
      assert.equal(classifyGitPath('.github/workflows/ci.yml'), 'repo-metadata');
      assert.equal(classifyGitPath(`${RUNTIME_STORE_PREFIX}CURRENT.json`), 'forbidden');
      assert.equal(classifyGitPath('docs/assets/extra.svg'), 'unclassified');
      assert.equal(classifyGitPath('docs/assets/project-memory-hero.png'), 'unclassified');
      assert.equal(classifyGitPath('mystery.txt'), 'unclassified');
    },
  },
  {
    id: 'PKG-002-reject-unsafe-git-paths',
    run() {
      assert.throws(() => assertPortableGitPath('../escape'), /unsafe/);
      assert.throws(() => assertPortableGitPath('foo\\bar'), /portable/);
      assert.equal(classifyGitPath(`${RUNTIME_STORE_PREFIX}HISTORY.ndjson`), 'forbidden');
      const inventory = buildInventory([
        'package.json',
        `${SKILL_PREFIX}SKILL.md`,
        '.autopilot/README.md',
      ]);
      assert.deepEqual(inventory.skill, [`${SKILL_PREFIX}SKILL.md`]);
      assert.deepEqual(inventory.repoOnly, ['.autopilot/README.md']);
      assert.equal(inventory.skill.some((file) => file.startsWith('.autopilot/')), false);
      assert.throws(() => buildInventory(['mystery.txt']), /unclassified/);
      assert.throws(() => buildInventory([`${RUNTIME_STORE_PREFIX}CURRENT.json`]), /runtime store/);
    },
  },
  {
    id: 'PKG-003-git-index-ignores-worktree-extras',
    run() {
      const root = makeGitRepo('index');
      try {
        writeTracked(root, 'package.json', '{}\n');
        writeTracked(root, `${SKILL_PREFIX}SKILL.md`, '---\nname: project-memory\n---\n');
        writeFileSync(path.join(root, 'untracked-extra.txt'), 'should not be inventoried\n');
        writeFileSync(path.join(root, '.gitignore'), 'ignored.txt\n');
        git(root, ['add', '.gitignore']);
        git(root, ['commit', '-qm', 'fixture']);
        writeFileSync(path.join(root, 'ignored.txt'), 'ignored\n');
        mkdirSync(path.join(root, '.codex', 'project-memory'), { recursive: true });
        writeFileSync(path.join(root, '.codex', 'project-memory', 'CURRENT.json'), '{"secret":"must-not-be-read"}\n');
        const index = listGitIndex(root);
        assert.deepEqual(index.files, [`${SKILL_PREFIX}SKILL.md`, '.gitignore', 'package.json']);
        assert.equal(index.files.some((file) => file.startsWith(RUNTIME_STORE_PREFIX)), false);
        assert.equal(index.files.includes('untracked-extra.txt'), false);
        assert.equal(index.files.includes('ignored.txt'), false);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-004-runtime-store-rejected-without-reading',
    run() {
      const root = makeGitRepo('store');
      try {
        writeTracked(root, `${SKILL_PREFIX}SKILL.md`, 'ok\n');
        writeTracked(root, `${RUNTIME_STORE_PREFIX}CURRENT.json`, 'must-not-be-opened\n');
        git(root, ['commit', '-qm', 'illegal-store']);
        assert.throws(() => inventoryFromGit(root), /runtime store must not be tracked/);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-005-this-repo-git-inventory',
    run() {
      const inventory = inventoryFromGit(repoRoot);
      assertInventoryContract(inventory);
      assert.equal(inventory.all.some((file) => file.startsWith(RUNTIME_STORE_PREFIX)), false);
      assert.ok(inventory.repoOnly.some((file) => file.startsWith('.autopilot/')));
      assert.ok(inventory.repoOnly.some((file) => file.startsWith('docs/research/')));
      assert.equal(inventory.skill.some((file) => file.startsWith('.autopilot/')), false);
      assert.equal(inventory.skill.some((file) => file.startsWith('docs/research/')), false);
      for (const file of REQUIRED_SKILL_FILES) assert.ok(inventory.skill.includes(file), file);
      assert.ok(inventory.repoMetadata.includes('LICENSE'));
      assert.equal(inventory.skill.includes('LICENSE'), false);
      for (const image of [
        'docs/assets/project-memory-lifecycle.svg',
        'docs/assets/project-memory-system.svg',
        'docs/assets/project-memory-wave.svg',
        'docs/assets/project-memory-hero.png',
      ]) {
        assert.equal(inventory.all.includes(image), false, image);
        assert.equal(inventory.repoMetadata.includes(image), false, image);
        assert.equal(inventory.skill.includes(image), false, image);
        assert.equal(classifyGitPath(image), 'unclassified');
      }
      assert.ok(inventory.skill.some((file) => file.startsWith(`${SKILL_PREFIX}scripts/lib/`)));
      assert.ok(inventory.skill.some((file) => file.startsWith(`${SKILL_PREFIX}scripts/tests/core/`)));
      const skillFromGit = inventory.all.filter((file) => file.startsWith(SKILL_PREFIX));
      assert.deepEqual(inventory.skill, skillFromGit);
    },
  },
  {
    id: 'PKG-006-npm-pack-is-not-codex-artifact',
    run() {
      const inventory = inventoryFromGit(repoRoot);
      const pack = parseNpmPackJson(JSON.stringify([{
        filename: 'codex-project-memory-skill-1.0.0.tgz',
        files: [
          ...inventory.skill.map((file) => ({ path: file })),
          { path: 'package.json' },
          { path: 'README.md' },
        ],
      }]));
      assertNpmPackIsNotSkillArtifact(pack, inventory);
      assert.throws(() => assertNpmPackIsNotSkillArtifact({ files: [...inventory.skill] }, inventory), /equals the skill artifact/);
      assert.throws(() => assertNpmPackIsNotSkillArtifact({
        files: [...inventory.skill, `${RUNTIME_STORE_PREFIX}CURRENT.json`],
      }, inventory), /runtime store/);
    },
  },
  {
    id: 'PKG-007-missing-required-skill-fails',
    run() {
      const files = [
        'package.json',
        'package-lock.json',
        'LICENSE',
        'README.md',
        'SECURITY.md',
        'AGENTS.md',
        '.gitignore',
        '.gitattributes',
        '.github/workflows/ci.yml',
        'examples/AGENTS.snippet.md',
        'examples/snapshot.minimal.json',
        'examples/snapshot.source-backed.json',
        'examples/source-anchor.md',
        'scripts/validate-package.mjs',
        `${SKILL_PREFIX}agents/openai.yaml`,
      ];
      const inventory = buildInventory(files);
      assert.throws(() => assertInventoryContract(inventory), /required skill files are missing/);
    },
  },
  {
    id: 'PKG-008-dest-rejects-escape-and-real-home',
    run() {
      const tmp = mkdtempSync(path.join(os.tmpdir(), 'pm-pkg-dest-'));
      try {
        const codexHome = path.join(tmp, 'codex-home');
        const skills = path.join(codexHome, 'skills');
        assert.equal(path.resolve(assertSkillsDest(codexHome, skills)), path.resolve(skills));
        assert.throws(() => assertSkillsDest(codexHome, path.join(skills, '..', '..', 'escape')), /outside temp CODEX_HOME\/skills/);
        assert.throws(() => assertSkillsDest(codexHome, path.join(tmp, 'outside')), /outside temp CODEX_HOME\/skills/);
        assert.throws(() => assertSkillsDest(codexHome, path.join(skills, '..', 'project-memory', '..', '..', 'escape')), /unsafe path components|outside/);
        const realCodex = path.join(os.homedir(), '.codex');
        assert.throws(() => assertTempCodexHome(realCodex), /real ~\/\.codex/);
        assert.throws(() => assertSkillsDest(realCodex, path.join(realCodex, 'skills')), /real ~\/\.codex/);
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-009-dest-refuses-junction-or-symlink',
    run() {
      const tmp = mkdtempSync(path.join(os.tmpdir(), 'pm-pkg-reparse-'));
      const outside = mkdtempSync(path.join(os.tmpdir(), 'pm-pkg-reparse-out-'));
      const linkPath = path.join(tmp, 'codex-home', 'skills', 'project-memory');
      let createdKind = null;
      const removeLink = () => {
        if (!existsSync(linkPath) && !lstatIfPresentSafe(linkPath)) return;
        try {
          const stat = lstatSync(linkPath);
          if (stat.isSymbolicLink()) unlinkSync(linkPath);
          else if (process.platform === 'win32') {
            try { unlinkSync(linkPath); } catch { rmSync(linkPath, { recursive: false, force: true }); }
          }
        } catch {
          /* dest may already be gone */
        }
      };
      try {
        writeFileSync(path.join(outside, 'marker.txt'), 'outside-must-not-change\n');
        mkdirSync(path.dirname(linkPath), { recursive: true });
        createdKind = createReparseOrSkip(linkPath, outside);
        const before = readFileSync(path.join(outside, 'marker.txt'), 'utf8');
        const destStat = lstatSync(linkPath);
        assert.equal(destStat.isSymbolicLink() || destStat.isDirectory(), true);
        assert.throws(() => assertSkillsDest(path.join(tmp, 'codex-home'), linkPath), /symlink|junction|reparse/);
        assert.throws(() => assertUninstallDest(path.join(tmp, 'codex-home')), /symlink|junction|reparse|unverified|missing/);
        assert.equal(readFileSync(path.join(outside, 'marker.txt'), 'utf8'), before);
        assert.equal(existsSync(path.join(outside, 'marker.txt')), true);
      } finally {
        removeLink();
        rmSync(tmp, { recursive: true, force: true });
        rmSync(outside, { recursive: true, force: true });
      }
      assert.ok(createdKind);
    },
  },
  {
    id: 'PKG-015-files-allowlist-byte-equal',
    run() {
      const expectedFiles = [
        '.codex/skills/project-memory',
        'AGENTS.md',
        'LICENSE',
        'README.md',
        'SECURITY.md',
        'examples',
        'package.json',
      ];
      const packageJson = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
      assert.deepEqual([...DISTRIBUTABLE_FILES], expectedFiles);
      assert.deepEqual(packageJson.files, expectedFiles);
      assert.equal(JSON.stringify(packageJson.files), JSON.stringify([...DISTRIBUTABLE_FILES]));
      assert.equal(packageJson.files.includes('docs/assets'), false);
      assert.equal(DISTRIBUTABLE_FILES.includes('docs/assets'), false);
      assert.equal(packageJson.files.some((entry) => entry === 'docs/assets' || entry.startsWith('docs/assets/')), false);
      assert.equal(DISTRIBUTABLE_FILES.some((entry) => entry === 'docs/assets' || entry.startsWith('docs/assets/')), false);
      assert.equal(DISTRIBUTABLE_FILES.some((entry) => entry === '.autopilot' || entry.startsWith('.autopilot/')), false);
      assert.equal(DISTRIBUTABLE_FILES.some((entry) => entry.split('/').includes('node_modules')), false);
      assert.equal(DISTRIBUTABLE_FILES.some((entry) => entry === RUNTIME_STORE_PREFIX.slice(0, -1) || entry.startsWith(RUNTIME_STORE_PREFIX)), false);
      const drifted = ['.autopilot', ...expectedFiles];
      assert.notDeepEqual(packageJson.files, drifted);
      assert.notEqual(JSON.stringify(drifted), JSON.stringify([...DISTRIBUTABLE_FILES]));
    },
  },
  {
    id: 'PKG-016-pack-purity-and-equality',
    run() {
      const inventory = inventoryFromGit(repoRoot);
      assert.throws(() => assertNpmPackPurity({
        files: [...inventory.skill, 'package.json', '.autopilot/README.md'],
      }), /\.autopilot/);
      assert.throws(() => assertNpmPackPurity({
        files: [...inventory.skill, `${RUNTIME_STORE_PREFIX}CURRENT.json`],
      }), /runtime store/);
      assert.throws(() => assertNpmPackPurity({
        files: [...inventory.skill, 'node_modules/ajv/package.json'],
      }), /node_modules/);
      const extras = assertNoUnexpectedPackageableExtras(repoRoot);
      const expected = expectedNpmPackFiles(inventory, extras);
      assert.equal(expected.some((file) => file.startsWith('.autopilot/')), false);
      assert.equal(expected.some((file) => file.startsWith('docs/research/')), false);
      assert.equal(expected.some((file) => file.startsWith('.github/')), false);
      assert.ok(expected.includes('package.json'));
      assert.ok(expected.includes('README.md'));
      assert.ok(expected.includes('LICENSE'));
      assert.ok(expected.includes('examples/AGENTS.snippet.md'));
      assert.equal(expected.includes('docs/assets/project-memory-system.svg'), false);
      assert.equal(expected.includes('docs/assets/project-memory-lifecycle.svg'), false);
      assert.equal(expected.includes('docs/assets/project-memory-wave.svg'), false);
      assert.equal(expected.includes('docs/assets/project-memory-hero.png'), false);
      assert.equal(expected.some((file) => file === 'docs/assets' || file.startsWith('docs/assets/')), false);
      for (const file of inventory.skill) assert.ok(expected.includes(file), file);
      const pack = runNpmPackDryRun(repoRoot);
      assertNpmPackEqualsDistributable(pack, inventory, extras);
      assert.deepEqual(pack.files, expected);
      assert.ok(pack.files.includes('LICENSE'));
      assert.equal(pack.files.includes('docs/assets/project-memory-system.svg'), false);
      assert.equal(pack.files.includes('docs/assets/project-memory-lifecycle.svg'), false);
      assert.equal(pack.files.includes('docs/assets/project-memory-wave.svg'), false);
      assert.equal(pack.files.includes('docs/assets/project-memory-hero.png'), false);
      assert.equal(pack.files.some((file) => file === 'docs/assets' || file.startsWith('docs/assets/')), false);
      assert.equal(pack.files.some((file) => file.startsWith('.autopilot/')), false);
    },
  },
  {
    id: 'PKG-017-untracked-packageable-extras',
    run() {
      const root = makeGitRepo('extras');
      try {
        writeTracked(root, 'package.json', '{}\n');
        writeTracked(root, `${SKILL_PREFIX}SKILL.md`, '---\nname: project-memory\n---\n');
        git(root, ['commit', '-qm', 'fixture']);
        writeFileSync(path.join(root, 'mystery.txt'), 'not packageable at root\n');
        assert.deepEqual(assertNoUnexpectedPackageableExtras(root), []);
        const hidden = path.join(root, '.codex', 'skills', 'project-memory', '.hidden-extra');
        writeFileSync(hidden, 'must-fail-closed\n');
        assert.throws(() => assertNoUnexpectedPackageableExtras(root), /unexpected packageable extra/);
        unlinkSync(hidden);
        const allowlisted = FORWARD_SKILL_ALLOWLIST[0];
        const allowlistedAbs = path.join(root, ...allowlisted.split('/'));
        mkdirSync(path.dirname(allowlistedAbs), { recursive: true });
        writeFileSync(allowlistedAbs, 'allowlisted-wip\n');
        assert.deepEqual(assertNoUnexpectedPackageableExtras(root), [allowlisted]);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-019-license-mit-lock-inventory-pack',
    run() {
      const packageJson = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
      const packageLock = JSON.parse(readFileSync(path.join(repoRoot, 'package-lock.json'), 'utf8'));
      const licenseText = readFileSync(path.join(repoRoot, 'LICENSE'), 'utf8').replaceAll('\r\n', '\n');

      assert.equal(packageJson.private, true);
      assert.equal(packageJson.license, 'MIT');
      assert.notEqual(packageJson.license, 'UNLICENSED');
      assert.equal(packageLock.packages[''].license, 'MIT');
      assert.equal(packageLock.packages[''].license, packageJson.license);
      assert.match(licenseText, /^MIT License\n/);
      assert.match(licenseText, /Copyright \(c\) 2026 Altarnik88/);
      assert.match(licenseText, /Permission is hereby granted, free of charge/);
      assert.match(licenseText, /THE SOFTWARE IS PROVIDED "AS IS"/);
      assert.doesNotMatch(licenseText, /UNLICENSED/);

      assert.ok(packageJson.files.includes('LICENSE'));
      assert.ok(DISTRIBUTABLE_FILES.includes('LICENSE'));
      assert.equal(classifyGitPath('LICENSE'), 'repo-metadata');

      const inventory = inventoryFromGit(repoRoot);
      assert.ok(inventory.repoMetadata.includes('LICENSE'));
      assert.equal(inventory.skill.includes('LICENSE'), false);
      assert.throws(
        () => assertInventoryContract(buildInventory(inventory.all.filter((file) => file !== 'LICENSE'))),
        /required repository metadata is missing \(LICENSE\)/,
      );

      const extras = assertNoUnexpectedPackageableExtras(repoRoot);
      const pack = runNpmPackDryRun(repoRoot);
      assert.ok(pack.files.includes('LICENSE'));
      assertNpmPackEqualsDistributable(pack, inventory, extras);
      const withoutLicense = pack.files.filter((file) => file !== 'LICENSE');
      assert.notDeepEqual(pack.files, withoutLicense);
    },
  },
  {
    id: 'PKG-020-public-diagrams-exact-pack',
    run() {
      const images = [
        'docs/assets/project-memory-lifecycle.svg',
        'docs/assets/project-memory-system.svg',
        'docs/assets/project-memory-wave.svg',
        'docs/assets/project-memory-hero.png',
        'docs/assets/project-memory-architecture.svg',
        'docs/assets/extra.svg',
      ];
      const packageJson = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
      const readme = readFileSync(path.join(repoRoot, 'README.md'), 'utf8');

      assert.equal(packageJson.files.includes('docs/assets'), false);
      assert.equal(DISTRIBUTABLE_FILES.includes('docs/assets'), false);
      assert.equal(matchesDistributableAllowlist('docs/assets'), false);
      assert.equal(matchesDistributableAllowlist('docs/assets/extra.svg'), false);
      assert.equal(matchesDistributableAllowlist('docs/assets/project-memory-hero.png'), false);
      assert.equal(matchesDistributableAllowlist('docs/assets/project-memory-architecture.svg'), false);
      assert.equal(classifyGitPath('docs/assets/extra.svg'), 'unclassified');
      assert.throws(() => buildInventory(['docs/assets/extra.svg']), /unclassified/);

      for (const image of images) {
        assert.equal(packageJson.files.includes(image), false, image);
        assert.equal(DISTRIBUTABLE_FILES.includes(image), false, image);
        assert.equal(classifyGitPath(image), 'unclassified', image);
        assert.equal(matchesDistributableAllowlist(image), false, image);
        assert.equal(readme.includes(image), false, image);
        assert.doesNotMatch(readme, new RegExp(image.replaceAll('.', '\\.')));
      }
      assert.doesNotMatch(readme, /!\[[^\]]*]\([^)]*docs\/assets\/[^)]+\)/);
      assert.doesNotMatch(readme, /\.(svg|png|jpg|jpeg|gif|webp)\b/i);

      const inventory = inventoryFromGit(repoRoot);
      for (const image of images) {
        assert.equal(inventory.all.includes(image), false, image);
        assert.equal(inventory.repoMetadata.includes(image), false, image);
      }
      assert.equal(inventory.all.some((file) => file === 'docs/assets' || file.startsWith('docs/assets/')), false);
      assertInventoryContract(buildInventory(inventory.all));

      const extras = assertNoUnexpectedPackageableExtras(repoRoot);
      const pack = runNpmPackDryRun(repoRoot);
      assertNpmPackEqualsDistributable(pack, inventory, extras);
      for (const image of images) assert.equal(pack.files.includes(image), false, image);
      assert.equal(pack.files.some((file) => file === 'docs/assets' || file.startsWith('docs/assets/')), false);
      assert.equal(pack.files.some((file) => file.startsWith('docs/research/')), false);
      assert.equal(pack.files.includes('docs/assets/extra.svg'), false);
    },
  },
];

function lstatIfPresentSafe(absolute) {
  try {
    return lstatSync(absolute);
  } catch {
    return null;
  }
}

function createReparseOrSkip(linkPath, target) {
  try {
    symlinkSync(target, linkPath, 'junction');
    return 'junction';
  } catch (junctionError) {
    try {
      symlinkSync(target, linkPath, 'dir');
      return 'symlink';
    } catch (symlinkError) {
      const error = new Error(
        `cannot create junction (${junctionError.code || junctionError.message}) or symlink (${symlinkError.code || symlinkError.message})`,
      );
      error.name = 'Skip';
      error.reason = error.message;
      throw error;
    }
  }
}
