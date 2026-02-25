import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { detectProjectType } from '../src/config/project-type.js';

describe('detectProjectType', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(process.cwd(), 'tmp-project-type-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('detects symfony from require', () => {
    fs.writeFileSync(
      path.join(tmpDir, 'composer.json'),
      JSON.stringify({ require: { 'symfony/framework-bundle': '^7.0' } }, null, 2),
      'utf-8'
    );
    expect(detectProjectType(tmpDir)).toBe('symfony');
  });

  it('detects symfony from require-dev when not in require', () => {
    fs.writeFileSync(
      path.join(tmpDir, 'composer.json'),
      JSON.stringify({ 'require-dev': { 'symfony/framework-bundle': '^7.0' } }, null, 2),
      'utf-8'
    );
    expect(detectProjectType(tmpDir)).toBe('symfony');
  });

  it('detects laravel from require', () => {
    fs.writeFileSync(
      path.join(tmpDir, 'composer.json'),
      JSON.stringify({ require: { 'laravel/framework': '^11.0' } }, null, 2),
      'utf-8'
    );
    expect(detectProjectType(tmpDir)).toBe('laravel');
  });

  it('detects laravel from require-dev when not in require', () => {
    fs.writeFileSync(
      path.join(tmpDir, 'composer.json'),
      JSON.stringify({ 'require-dev': { 'laravel/framework': '^11.0' } }, null, 2),
      'utf-8'
    );
    expect(detectProjectType(tmpDir)).toBe('laravel');
  });

  it('detects nodejs from package.json', () => {
    fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({ name: 'my-app' }, null, 2), 'utf-8');
    expect(detectProjectType(tmpDir)).toBe('nodejs');
  });

  it('returns unknown when directory has no known project files', () => {
    expect(detectProjectType(tmpDir)).toBe('unknown');
  });
});
