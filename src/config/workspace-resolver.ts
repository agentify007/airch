import * as fs from 'node:fs';
import * as path from 'node:path';

/** Subfolder used when running airch inside the airch repo itself. */
export const AIRCH_WORKSPACE_SUBDIR = 'airch-workspace';

/**
 * Returns true if the given directory is the airch package root (this repo).
 */
export function isAirchProjectRoot(dir: string): boolean {
  const resolved = path.resolve(dir);
  const pkgPath = path.join(resolved, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    return false;
  }
  try {
    const raw = fs.readFileSync(pkgPath, 'utf-8');
    const data = JSON.parse(raw) as { name?: string };
    return data?.name === 'airch';
  } catch {
    return false;
  }
}

/**
 * Resolves the workspace root for airch. When the requested path is the airch
 * project itself, returns a subfolder so the repo is not polluted. Otherwise
 * returns the requested path unchanged.
 */
export function getWorkspaceRoot(requestedPath: string): string {
  const resolved = path.resolve(requestedPath);
  if (isAirchProjectRoot(resolved)) {
    return path.join(resolved, AIRCH_WORKSPACE_SUBDIR);
  }
  return resolved;
}
