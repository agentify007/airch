import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * UI stack names that can be detected or set in config.
 * Maps to the ui-ux-pro-max skill's --stack values.
 */
export type UiStackId = 'tailwind' | 'react' | 'nextjs' | 'vue' | 'svelte' | 'shadcn' | string;

/** Skill stack identifier used in .cursor/rules/ui-stack.mdc (e.g. html-tailwind, react). */
const UI_STACK_TO_SKILL: Record<string, string> = {
  tailwind: 'html-tailwind',
  react: 'react',
  nextjs: 'nextjs',
  vue: 'vue',
  svelte: 'svelte',
  shadcn: 'shadcn',
};

/**
 * Maps a detected or configured UI stack id to the skill's stack name.
 * Unknown ids are passed through (e.g. flutter, swiftui).
 */
export function mapToSkillStack(uiStack: string): string {
  const normalized = uiStack.toLowerCase().trim();
  return UI_STACK_TO_SKILL[normalized] ?? uiStack;
}

/**
 * Detects UI stack from the project directory (package.json dependencies).
 * Returns null if none detected.
 */
export function detectUiStack(dir: string): UiStackId | null {
  const resolved = path.resolve(dir);
  const pkgPath = path.join(resolved, 'package.json');
  if (!fs.existsSync(pkgPath)) return null;
  try {
    const raw = fs.readFileSync(pkgPath, 'utf-8');
    const data = JSON.parse(raw) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    const deps = { ...data.dependencies, ...data.devDependencies };
    if (typeof deps['tailwindcss'] === 'string') return 'tailwind';
    if (typeof deps['next'] === 'string') return 'nextjs';
    if (typeof deps['react'] === 'string') return 'react';
    if (typeof deps['vue'] === 'string') return 'vue';
    if (typeof deps['svelte'] === 'string') return 'svelte';
  } catch {
    // ignore
  }
  return null;
}
