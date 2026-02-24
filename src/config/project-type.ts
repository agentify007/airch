import * as fs from 'node:fs';
import * as path from 'node:path';

export type ProjectType = 'symfony' | 'laravel' | 'nodejs' | 'java' | 'unknown';

/**
 * Detects the project type from the given directory (composer.json, package.json, pom.xml, build.gradle).
 */
export function detectProjectType(dir: string): ProjectType {
  const resolved = path.resolve(dir);

  const composerPath = path.join(resolved, 'composer.json');
  if (fs.existsSync(composerPath)) {
    try {
      const raw = fs.readFileSync(composerPath, 'utf-8');
      const data = JSON.parse(raw) as { require?: Record<string, string> };
      const require = data?.require ?? {};
      if (typeof require['symfony/framework-bundle'] === 'string') return 'symfony';
      if (typeof require['laravel/framework'] === 'string') return 'laravel';
    } catch {
      // fall through
    }
  }

  if (fs.existsSync(path.join(resolved, 'package.json'))) {
    return 'nodejs';
  }
  if (fs.existsSync(path.join(resolved, 'pom.xml')) || fs.existsSync(path.join(resolved, 'build.gradle')) || fs.existsSync(path.join(resolved, 'build.gradle.kts'))) {
    return 'java';
  }

  return 'unknown';
}
