import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ConfigManager } from '../src/config/config-manager.js';

describe('ConfigManager', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(process.cwd(), 'tmp-config-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('init creates .airch/config.yaml with projectName', () => {
    const cm = new ConfigManager(tmpDir);
    cm.init('MyApp');

    expect(fs.existsSync(cm.getPath())).toBe(true);
    const content = fs.readFileSync(cm.getPath(), 'utf-8');
    expect(content).toContain('projectName');
    expect(content).toContain('MyApp');
  });

  it('load returns parsed config after init', () => {
    const cm = new ConfigManager(tmpDir);
    cm.init('MyApp');

    const loaded = cm.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.projectName).toBe('MyApp');
  });

  it('load returns null when config does not exist', () => {
    const cm = new ConfigManager(tmpDir);
    expect(cm.load()).toBeNull();
  });

  it('load returns uiStack when present in config', () => {
    fs.mkdirSync(path.join(tmpDir, '.airch'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, '.airch', 'config.yaml'),
      'projectName: MyApp\nuiStack: tailwind\n',
      'utf-8'
    );
    const cm = new ConfigManager(tmpDir);
    const loaded = cm.load();
    expect(loaded).not.toBeNull();
    expect(loaded?.uiStack).toBe('tailwind');
  });

  it('init preserves existing uiStack when re-initing', () => {
    fs.mkdirSync(path.join(tmpDir, '.airch'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpDir, '.airch', 'config.yaml'),
      'projectName: OldName\nuiStack: react\n',
      'utf-8'
    );
    const cm = new ConfigManager(tmpDir);
    const existing = cm.load();
    cm.init('NewName', existing?.uiStack);
    const loaded = cm.load();
    expect(loaded?.projectName).toBe('NewName');
    expect(loaded?.uiStack).toBe('react');
  });
});
