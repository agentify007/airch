import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import yaml from 'js-yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, '..');
const binPath = path.join(repoRoot, 'bin', 'airch.js');

describe('init command', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(process.cwd(), 'tmp-init-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('creates .airch/config.yaml and template files with --name', () => {
    execSync(`node "${binPath}" init "${tmpDir}" --name TestProj`, {
      cwd: repoRoot,
      stdio: 'pipe',
    });

    const configPath = path.join(tmpDir, '.airch', 'config.yaml');
    expect(fs.existsSync(configPath)).toBe(true);
    const config = yaml.load(fs.readFileSync(configPath, 'utf-8')) as { projectName?: string };
    expect(config?.projectName).toBe('TestProj');

    expect(fs.existsSync(path.join(tmpDir, 'implementation_plan.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'implementation_state.md'))).toBe(true);
  });

  it('creates .airch/config.yaml and template files with --workspace', () => {
    execSync(`node "${binPath}" init --workspace "${tmpDir}" --name MyApp`, {
      cwd: repoRoot,
      stdio: 'pipe',
    });

    const configPath = path.join(tmpDir, '.airch', 'config.yaml');
    expect(fs.existsSync(configPath)).toBe(true);
    const config = yaml.load(fs.readFileSync(configPath, 'utf-8')) as { projectName?: string };
    expect(config?.projectName).toBe('MyApp');

    expect(fs.existsSync(path.join(tmpDir, 'implementation_plan.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'implementation_state.md'))).toBe(true);
  });

  it('copies templates/* and .cursor/* with stack-specific rule for project type', () => {
    fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({ name: 'my-app' }, null, 2), 'utf-8');
    execSync(`node "${binPath}" init "${tmpDir}" --name MyApp`, {
      cwd: repoRoot,
      stdio: 'pipe',
    });

    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'development-workflow.mdc'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'skills', 'generate-plan', 'SKILL.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'agents', 'verifier.md'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'stacks'))).toBe(false);
    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'project-stack.mdc'))).toBe(true);
    const projectStack = fs.readFileSync(path.join(tmpDir, '.cursor', 'rules', 'project-stack.mdc'), 'utf-8');
    expect(projectStack).toContain('Node.js');
  });

  it('does not copy rules/stacks or project-stack.mdc when project type is unknown', () => {
    execSync(`node "${binPath}" init "${tmpDir}" --name UnknownProj`, {
      cwd: repoRoot,
      stdio: 'pipe',
    });

    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'stacks'))).toBe(false);
    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'project-stack.mdc'))).toBe(false);
    expect(fs.existsSync(path.join(tmpDir, '.cursor', 'rules', 'development-workflow.mdc'))).toBe(true);
  });

  it('writes .cursor/rules/ui-stack.mdc when Tailwind detected in package.json', () => {
    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({ name: 'my-app', devDependencies: { tailwindcss: '^3.0.0' } }, null, 2),
      'utf-8'
    );
    execSync(`node "${binPath}" init "${tmpDir}" --name MyApp`, {
      cwd: repoRoot,
      stdio: 'pipe',
    });

    const uiStackPath = path.join(tmpDir, '.cursor', 'rules', 'ui-stack.mdc');
    expect(fs.existsSync(uiStackPath)).toBe(true);
    const content = fs.readFileSync(uiStackPath, 'utf-8');
    expect(content).toContain('html-tailwind');
    expect(content).toContain('ui-ux-pro-max');
  });

  it('when run inside airch repo, creates everything in airch-workspace/', () => {
    const fakeAirchRoot = fs.mkdtempSync(path.join(process.cwd(), 'tmp-airch-repo-'));
    try {
      fs.writeFileSync(
        path.join(fakeAirchRoot, 'package.json'),
        JSON.stringify({ name: 'airch' }, null, 2),
        'utf-8'
      );
      execSync(`node "${binPath}" init "${fakeAirchRoot}" --name AirchDev`, {
        cwd: repoRoot,
        stdio: 'pipe',
      });

      const workspaceDir = path.join(fakeAirchRoot, 'airch-workspace');
      expect(fs.existsSync(workspaceDir)).toBe(true);
      const configPath = path.join(workspaceDir, '.airch', 'config.yaml');
      expect(fs.existsSync(configPath)).toBe(true);
      const config = yaml.load(fs.readFileSync(configPath, 'utf-8')) as { projectName?: string };
      expect(config?.projectName).toBe('AirchDev');
      expect(fs.existsSync(path.join(workspaceDir, 'implementation_plan.md'))).toBe(true);
      expect(fs.existsSync(path.join(workspaceDir, 'implementation_state.md'))).toBe(true);
    } finally {
      fs.rmSync(fakeAirchRoot, { recursive: true, force: true });
    }
  });
});
