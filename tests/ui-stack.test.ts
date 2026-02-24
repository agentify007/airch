import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { detectUiStack, mapToSkillStack } from '../src/config/ui-stack.js';

describe('ui-stack', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(process.cwd(), 'tmp-ui-stack-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('detectUiStack', () => {
    it('returns tailwind when tailwindcss in dependencies', () => {
      fs.writeFileSync(
        path.join(tmpDir, 'package.json'),
        JSON.stringify({ name: 'app', dependencies: { tailwindcss: '^3.0.0' } }, null, 2),
        'utf-8'
      );
      expect(detectUiStack(tmpDir)).toBe('tailwind');
    });

    it('returns tailwind when tailwindcss in devDependencies', () => {
      fs.writeFileSync(
        path.join(tmpDir, 'package.json'),
        JSON.stringify({ name: 'app', devDependencies: { tailwindcss: '^3.0.0' } }, null, 2),
        'utf-8'
      );
      expect(detectUiStack(tmpDir)).toBe('tailwind');
    });

    it('returns nextjs when next in dependencies', () => {
      fs.writeFileSync(
        path.join(tmpDir, 'package.json'),
        JSON.stringify({ name: 'app', dependencies: { next: '14.0.0' } }, null, 2),
        'utf-8'
      );
      expect(detectUiStack(tmpDir)).toBe('nextjs');
    });

    it('returns react when react in dependencies', () => {
      fs.writeFileSync(
        path.join(tmpDir, 'package.json'),
        JSON.stringify({ name: 'app', dependencies: { react: '18.0.0' } }, null, 2),
        'utf-8'
      );
      expect(detectUiStack(tmpDir)).toBe('react');
    });

    it('returns null when no package.json', () => {
      expect(detectUiStack(tmpDir)).toBeNull();
    });

    it('returns null when package.json has no matching deps', () => {
      fs.writeFileSync(
        path.join(tmpDir, 'package.json'),
        JSON.stringify({ name: 'app', dependencies: { lodash: '^4.0.0' } }, null, 2),
        'utf-8'
      );
      expect(detectUiStack(tmpDir)).toBeNull();
    });
  });

  describe('mapToSkillStack', () => {
    it('maps tailwind to html-tailwind', () => {
      expect(mapToSkillStack('tailwind')).toBe('html-tailwind');
    });

    it('maps react to react', () => {
      expect(mapToSkillStack('react')).toBe('react');
    });

    it('passes through unknown stack', () => {
      expect(mapToSkillStack('flutter')).toBe('flutter');
    });
  });
});
