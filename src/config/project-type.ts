import * as fs from 'node:fs';
import * as path from 'node:path';

export type ProjectType = 'symfony' | 'laravel' | 'nodejs' | 'java' | 'unknown';

/**
 * Detects the project type from the given directory.
 * Order (optimal: framework-specific first, then language/runtime):
 * 1. composer.json — require or require-dev: symfony/framework-bundle → symfony, laravel/framework → laravel
 * 2. package.json → nodejs
 * 3. pom.xml / build.gradle(.kts) → java
 * 4. otherwise → unknown
 */
export function detectProjectType(dir: string): ProjectType {
  const resolved = path.resolve(dir);

  const composerPath = path.join(resolved, 'composer.json');
  if (fs.existsSync(composerPath)) {
    try {
      const raw = fs.readFileSync(composerPath, 'utf-8');
      const data = JSON.parse(raw) as {
        require?: Record<string, string>;
        'require-dev'?: Record<string, string>;
      };
      const require = data?.require ?? {};
      const requireDev = data?.['require-dev'] ?? {};
      const allDeps = { ...require, ...requireDev };
      if (typeof allDeps['symfony/framework-bundle'] === 'string') return 'symfony';
      if (typeof allDeps['laravel/framework'] === 'string') return 'laravel';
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
