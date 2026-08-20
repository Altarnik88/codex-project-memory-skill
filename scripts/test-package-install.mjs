import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  assertSkillsDest,
  assertTempCodexHome,
  assertUninstallDest,
  materializeSkillCandidate,
  skillInstallDest,
} from './package-inventory.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceSkill = path.join(repoRoot, '.codex', 'skills', 'project-memory');
const officialInstaller = path.join(os.homedir(), '.codex', 'skills', '.system', 'skill-installer', 'scripts', 'install-skill-from-github.py');

class Skip extends Error {
  constructor(reason) {
    super(reason);
    this.name = 'Skip';
    this.reason = reason;
  }
}

function fingerprint(root) {
  if (!existsSync(root)) return { exists: false, entries: [] };
  const entries = [];
  const walk = (directory, relative) => {
    for (const name of readdirSync(directory).sort()) {
      const portable = relative ? `${relative}/${name}` : name;
      const absolute = path.join(directory, name);
      const stat = lstatSync(absolute);
      if (stat.isDirectory()) {
        entries.push(`d:${portable}`);
        walk(absolute, portable);
      } else {
        entries.push(`f:${portable}:${stat.size}`);
      }
    }
  };
  walk(root, '');
  return { exists: true, entries };
}

function git(root, args, extraEnv = {}) {
  const result = spawnSync('git', ['-C', root, ...args], {
    encoding: 'utf8',
    windowsHide: true,
    shell: false,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...extraEnv },
  });
  if (result.status !== 0) throw new Error(result.stderr || `git ${args.join(' ')} failed`);
  return result;
}

function makeTempGitProject(label) {
  const root = mkdtempSync(path.join(os.tmpdir(), `pm-pkg-proj-${label}-`));
  git(root, ['init', '-q']);
  git(root, ['config', 'user.name', 'Package Install Test']);
  git(root, ['config', 'user.email', 'package-install@example.invalid']);
  writeFileSync(path.join(root, 'README.md'), '# fixture\n');
  git(root, ['add', 'README.md']);
  git(root, ['commit', '-qm', 'fixture']);
  return root;
}

function makeTempCodexHome(label) {
  const root = mkdtempSync(path.join(os.tmpdir(), `pm-pkg-codex-${label}-`));
  assertTempCodexHome(root);
  mkdirSync(path.join(root, 'skills'), { recursive: true });
  return root;
}

function copySkillLikeInstaller(src, dest, codexHome) {
  assertSkillsDest(codexHome, dest);
  if (path.basename(path.resolve(dest)) !== 'project-memory') throw new Error('skill dest name must be project-memory');
  if (!existsSync(path.join(src, 'SKILL.md'))) throw new Error('SKILL.md not found in selected skill directory.');
  if (existsSync(dest)) throw new Error(`Destination already exists: ${dest}`);
  mkdirSync(path.dirname(dest), { recursive: true });
  cpSync(src, dest, { recursive: true, errorOnExist: true, force: false });
}

function installSkillFromGitIndex(codexHome) {
  const dest = skillInstallDest(codexHome);
  assertSkillsDest(codexHome, dest);
  if (existsSync(dest)) throw new Error(`Destination already exists: ${dest}`);
  materializeSkillCandidate(repoRoot, dest);
  return dest;
}

function uninstallInstalledSkill(codexHome) {
  const realDest = assertUninstallDest(codexHome);
  rmSync(realDest, { recursive: true, force: false });
}

export function officialInstallerDisposition({
  pythonCommand,
  installerExists,
  ci = false,
  platform = process.platform,
} = {}) {
  if (!pythonCommand) {
    return {
      action: 'skip',
      code: 'python-unavailable',
      reason: 'python is not available for the official installer',
    };
  }
  if (!installerExists) {
    const requireGate = Boolean(ci) && (platform === 'win32' || platform === 'linux');
    if (requireGate) {
      return {
        action: 'fail',
        code: 'official-installer-required',
        reason: 'official installer is required on Windows/Ubuntu CI',
      };
    }
    return {
      action: 'skip',
      code: 'official-installer-unavailable',
      reason: 'official installer is not present on this machine',
    };
  }
  return { action: 'run', code: null, reason: null };
}

function helperEnv() {
  const env = { ...process.env, NO_COLOR: '1' };
  delete env.NODE_OPTIONS;
  delete env.NODE_PATH;
  env.NODE_PATH = path.join(os.tmpdir(), 'pm-pkg-no-node-path');
  return env;
}

function runInstalled(helper, args, { cwd, root }) {
  return spawnSync(process.execPath, [helper, ...args, '--root', root], {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    shell: false,
    env: helperEnv(),
  });
}

function findPython() {
  for (const command of ['python', 'py', 'python3']) {
    const result = spawnSync(command, ['--version'], { encoding: 'utf8', windowsHide: true, shell: false });
    if (result.status === 0) return command;
  }
  return null;
}

export const CASES = [
  {
    id: 'PKG-010-copy-refuses-existing-dest',
    run() {
      const codexHome = makeTempCodexHome('exists');
      const outside = mkdtempSync(path.join(os.tmpdir(), 'pm-pkg-outside-'));
      try {
        const dest = installSkillFromGitIndex(codexHome);
        const beforeHome = fingerprint(codexHome);
        const beforeOutside = fingerprint(outside);
        const marker = readFileSync(path.join(dest, 'SKILL.md'), 'utf8');
        assert.throws(() => copySkillLikeInstaller(sourceSkill, dest, codexHome), /already exists/);
        assert.equal(existsSync(dest), true);
        assert.equal(readFileSync(path.join(dest, 'SKILL.md'), 'utf8'), marker);
        assert.deepEqual(fingerprint(codexHome), beforeHome);
        assert.deepEqual(fingerprint(outside), beforeOutside);
      } finally {
        rmSync(codexHome, { recursive: true, force: true });
        rmSync(outside, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-011-reject-dest-outside-temp-skills',
    run() {
      const codexHome = makeTempCodexHome('escape');
      const outside = mkdtempSync(path.join(os.tmpdir(), 'pm-pkg-escape-'));
      try {
        const beforeHome = fingerprint(codexHome);
        const beforeOutside = fingerprint(outside);
        const escaped = path.join(outside, 'project-memory');
        assert.equal(existsSync(escaped), false);
        assert.throws(() => copySkillLikeInstaller(sourceSkill, escaped, codexHome), /outside temp CODEX_HOME\/skills/);
        assert.equal(existsSync(escaped), false);
        assert.deepEqual(fingerprint(codexHome), beforeHome);
        assert.deepEqual(fingerprint(outside), beforeOutside);
        const traversal = path.join(codexHome, 'skills', '..', '..', path.basename(outside), 'project-memory');
        assert.throws(() => copySkillLikeInstaller(sourceSkill, traversal, codexHome), /unsafe path components|outside temp CODEX_HOME\/skills/);
        assert.equal(existsSync(escaped), false);
        assert.deepEqual(fingerprint(outside), beforeOutside);
      } finally {
        rmSync(codexHome, { recursive: true, force: true });
        rmSync(outside, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-012-uninstall-preserves-consumer-store',
    run() {
      const codexHome = makeTempCodexHome('uninstall');
      const project = makeTempGitProject('store');
      try {
        const dest = installSkillFromGitIndex(codexHome);
        const store = path.join(project, '.codex', 'project-memory');
        mkdirSync(store, { recursive: true });
        const token = `store-marker-${Date.now()}\n`;
        writeFileSync(path.join(store, 'HISTORY.ndjson'), token);
        const storeBefore = fingerprint(store);
        uninstallInstalledSkill(codexHome);
        assert.equal(existsSync(dest), false);
        assert.equal(existsSync(store), true);
        assert.equal(readFileSync(path.join(store, 'HISTORY.ndjson'), 'utf8'), token);
        assert.deepEqual(fingerprint(store), storeBefore);
        assert.throws(() => uninstallInstalledSkill(codexHome), /missing|unverified/);
        assert.equal(readFileSync(path.join(store, 'HISTORY.ndjson'), 'utf8'), token);
      } finally {
        rmSync(codexHome, { recursive: true, force: true });
        rmSync(project, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-013-installed-helper-smoke',
    run() {
      const codexHome = makeTempCodexHome('smoke');
      const project = makeTempGitProject('smoke');
      try {
        const dest = installSkillFromGitIndex(codexHome);
        const helper = path.join(dest, 'scripts', 'project-memory.mjs');
        const template = path.join(dest, 'assets', 'init-v3.template.json');
        const schema = path.join(dest, 'references', 'snapshot-v1.schema.json');
        assert.equal(existsSync(helper), true);
        assert.equal(existsSync(template), true);
        assert.equal(existsSync(schema), true);
        assert.equal(JSON.parse(readFileSync(schema, 'utf8')).title, 'Project Memory Snapshot v1');

        const version = spawnSync(process.execPath, [helper, '--version'], {
          cwd: project,
          encoding: 'utf8',
          windowsHide: true,
          shell: false,
          env: helperEnv(),
        });
        assert.equal(version.status, 0, version.stderr);
        assert.match(version.stdout, /^project-memory 2\.0\.0\n?$/);

        const doctorEmpty = runInstalled(helper, ['doctor'], { cwd: project, root: project });
        assert.equal(doctorEmpty.status === 0 || doctorEmpty.stderr.includes('not initialized') || doctorEmpty.stdout.includes('uninitialized'), true, doctorEmpty.stderr);

        const init = runInstalled(helper, ['init', '--schema', '3', '--file', template], { cwd: project, root: project });
        assert.equal(init.status, 0, init.stderr);
        assert.match(init.stdout, /project memory v3 initialized/);
        assert.equal(existsSync(path.join(project, '.codex', 'project-memory', 'HISTORY.ndjson')), true);

        const doctor = runInstalled(helper, ['doctor'], { cwd: project, root: project });
        assert.equal(doctor.status, 0, doctor.stderr);
        assert.match(doctor.stdout, /store=v3/);

        const inspect = runInstalled(helper, ['inspect'], { cwd: project, root: project });
        assert.equal(inspect.status, 0, inspect.stderr);

        const ready = runInstalled(helper, ['inspect', 'ready', '--json'], { cwd: project, root: project });
        assert.equal(ready.status, 0, ready.stderr);
        const view = JSON.parse(ready.stdout);
        assert.equal(Array.isArray(view.plan?.missing) || typeof view.plan?.sufficient === 'boolean', true);

        const store = path.join(project, '.codex', 'project-memory');
        assert.equal(existsSync(path.join(store, 'HISTORY.ndjson')), true);
        assert.equal(existsSync(path.join(dest, '.codex', 'project-memory')), false);
        assert.equal(path.relative(dest, store).startsWith('..') || path.isAbsolute(path.relative(dest, store)), true);
        assert.equal(existsSync(path.join(project, 'node_modules')), false);

        const snapshot = spawnSync(process.execPath, [helper, 'snapshot', 'template'], {
          cwd: project,
          encoding: 'utf8',
          windowsHide: true,
          shell: false,
          env: helperEnv(),
        });
        assert.equal(snapshot.status, 0, snapshot.stderr);
        assert.equal(JSON.parse(snapshot.stdout).schemaVersion, 1);
      } finally {
        rmSync(codexHome, { recursive: true, force: true });
        rmSync(project, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-014-official-installer-local-stub-dest-exists',
    run() {
      const python = findPython();
      const disposition = officialInstallerDisposition({
        pythonCommand: python,
        installerExists: existsSync(officialInstaller),
        ci: process.env.GITHUB_ACTIONS === 'true',
        platform: process.platform,
      });
      if (disposition.action === 'skip') {
        throw new Skip(`${disposition.code}: ${disposition.reason}`);
      }
      if (disposition.action !== 'run') {
        throw new Error(`${disposition.code}: ${disposition.reason}`);
      }
      const sourceRepo = mkdtempSync(path.join(os.tmpdir(), 'pm-pkg-skill-src-'));
      const codexHome = makeTempCodexHome('official');
      const destRoot = path.join(codexHome, 'skills');
      const dest = skillInstallDest(codexHome);
      try {
        const nested = path.join(sourceRepo, '.codex', 'skills', 'project-memory');
        mkdirSync(nested, { recursive: true });
        writeFileSync(path.join(nested, 'SKILL.md'), '---\nname: project-memory\n---\n');
        git(sourceRepo, ['init', '-q']);
        git(sourceRepo, ['config', 'user.name', 'Package Install Test']);
        git(sourceRepo, ['config', 'user.email', 'package-install@example.invalid']);
        git(sourceRepo, ['add', '.']);
        git(sourceRepo, ['commit', '-qm', 'skill']);
        git(sourceRepo, ['branch', '-M', 'main']);
        const fileUrl = pathToFileURL(sourceRepo).href.replace(/\/$/, '');
        installSkillFromGitIndex(codexHome);
        const before = fingerprint(codexHome);
        const result = spawnSync(python, [
          officialInstaller,
          '--repo', 'Altarnik88/codex-project-memory-skill',
          '--path', '.codex/skills/project-memory',
          '--ref', 'main',
          '--method', 'git',
          '--dest', destRoot,
        ], {
          encoding: 'utf8',
          windowsHide: true,
          shell: false,
          timeout: 45_000,
          env: {
            ...process.env,
            CODEX_HOME: codexHome,
            GIT_TERMINAL_PROMPT: '0',
            GIT_CONFIG_COUNT: '1',
            GIT_CONFIG_KEY_0: `url.${fileUrl}.insteadof`,
            GIT_CONFIG_VALUE_0: 'https://github.com/Altarnik88/codex-project-memory-skill.git',
          },
        });
        const combined = `${result.stdout ?? ''}${result.stderr ?? ''}`;
        if (result.status === 0) {
          throw new Error('official installer overwrote an existing dest');
        }
        if (/already exists/i.test(combined)) {
          assert.deepEqual(fingerprint(codexHome), before);
          return;
        }
        throw new Error(`PKG-014 local stub dest-exists smoke failed; not remote GitHub install proof: ${combined.slice(0, 180)}`);
      } finally {
        rmSync(codexHome, { recursive: true, force: true });
        rmSync(sourceRepo, { recursive: true, force: true });
      }
    },
  },
  {
    id: 'PKG-018-installer-skip-not-false-pass',
    run() {
      const missingPython = officialInstallerDisposition({
        pythonCommand: null,
        installerExists: true,
        ci: false,
        platform: 'win32',
      });
      assert.equal(missingPython.action, 'skip');
      assert.equal(missingPython.code, 'python-unavailable');
      assert.match(missingPython.reason, /python is not available/);
      assert.notEqual(missingPython.action, 'run');

      const localMissingInstaller = officialInstallerDisposition({
        pythonCommand: 'python',
        installerExists: false,
        ci: false,
        platform: 'win32',
      });
      assert.equal(localMissingInstaller.action, 'skip');
      assert.equal(localMissingInstaller.code, 'official-installer-unavailable');

      for (const platform of ['win32', 'linux']) {
        const ciMissing = officialInstallerDisposition({
          pythonCommand: 'python',
          installerExists: false,
          ci: true,
          platform,
        });
        assert.equal(ciMissing.action, 'fail');
        assert.equal(ciMissing.code, 'official-installer-required');
        assert.notEqual(ciMissing.action, 'skip');
      }

      const macCi = officialInstallerDisposition({
        pythonCommand: 'python',
        installerExists: false,
        ci: true,
        platform: 'darwin',
      });
      assert.equal(macCi.action, 'skip');
      assert.equal(macCi.code, 'official-installer-unavailable');

      const ready = officialInstallerDisposition({
        pythonCommand: 'python',
        installerExists: true,
        ci: true,
        platform: 'linux',
      });
      assert.equal(ready.action, 'run');
      assert.equal(ready.code, null);
    },
  },
];
