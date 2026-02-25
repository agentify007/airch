import { Command } from 'commander';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk';
import { ConfigManager } from '../config/config-manager.js';
import { detectProjectType, type ProjectType } from '../config/project-type.js';
import { detectUiStack, mapToSkillStack } from '../config/ui-stack.js';
import { getWorkspaceRoot, AIRCH_WORKSPACE_SUBDIR } from '../config/workspace-resolver.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getPackageRoot(): string {
  return path.join(__dirname, '..', '..');
}

function getTemplatesDir(): string {
  return path.join(getPackageRoot(), 'templates');
}

function getCursorBundleDir(): string {
  return path.join(getPackageRoot(), 'resources', 'cursor');
}

/** Copies contents of srcDir into destDir (destDir gets the same relative structure). */
function copyDirContents(srcDir: string, destDir: string): void {
  if (!fs.existsSync(srcDir)) return;
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const e of entries) {
    const srcPath = path.join(srcDir, e.name);
    const destPath = path.join(destDir, e.name);
    if (e.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyDirContents(srcPath, destPath);
    } else {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyTemplates(targetDir: string): void {
  const templatesDir = getTemplatesDir();
  copyDirContents(templatesDir, targetDir);
}

function copyCursorBundle(targetDir: string, projectType: ProjectType): void {
  const bundleDir = getCursorBundleDir();
  const cursorDir = path.join(targetDir, '.cursor');
  fs.mkdirSync(cursorDir, { recursive: true });
  copyDirContents(bundleDir, cursorDir);

  const stacksDir = path.join(cursorDir, 'rules', 'stacks');
  if (fs.existsSync(stacksDir)) {
    fs.rmSync(stacksDir, { recursive: true });
  }

  const uiStackDir = path.join(cursorDir, 'rules', 'ui-stack');
  if (fs.existsSync(uiStackDir)) {
    fs.rmSync(uiStackDir, { recursive: true });
  }

  if (projectType !== 'unknown') {
    const stackSrc = path.join(bundleDir, 'rules', 'stacks', `${projectType}.mdc`);
    const stackDest = path.join(cursorDir, 'rules', 'project-stack.mdc');
    if (fs.existsSync(stackSrc)) {
      fs.mkdirSync(path.dirname(stackDest), { recursive: true });
      fs.copyFileSync(stackSrc, stackDest);
    }
  }
}

function writeUiStackRule(cursorDir: string, skillStack: string): void {
  const rulesDir = path.join(cursorDir, 'rules');
  fs.mkdirSync(rulesDir, { recursive: true });
  const content = `---
description: UI stack for ui-ux-pro-max skill (project-specific)
alwaysApply: true
---

# UI Stack

When using the **ui-ux-pro-max** skill, use the **${skillStack}** stack by default for this project.

- Stack: \`${skillStack}\`
`;
  fs.writeFileSync(path.join(rulesDir, 'ui-stack.mdc'), content, 'utf-8');
}

/** Copies the active stack's guideline file from bundle to .cursor/rules/ui-stack/ when it exists. */
function copyUiStackGuidelines(cursorDir: string, skillStack: string): void {
  const bundleDir = getCursorBundleDir();
  const srcFile = path.join(bundleDir, 'rules', 'ui-stack', `${skillStack}.mdc`);
  if (!fs.existsSync(srcFile)) return;
  const destDir = path.join(cursorDir, 'rules', 'ui-stack');
  fs.mkdirSync(destDir, { recursive: true });
  const destFile = path.join(destDir, `${skillStack}.mdc`);
  fs.copyFileSync(srcFile, destFile);
}

function question(rl: readline.Interface, prompt: string, defaultValue: string): Promise<string> {
  const fullPrompt = defaultValue ? `${prompt} (${defaultValue}): ` : `${prompt}: `;
  return new Promise((resolve) => {
    rl.question(fullPrompt, (answer) => {
      resolve(answer.trim() || defaultValue);
    });
  });
}

function runInit(targetPath: string, projectName: string): void {
  const workspaceRoot = getWorkspaceRoot(targetPath);
  if (workspaceRoot !== targetPath) {
    console.log(chalk.cyan(`  Running inside airch repo → using ./${AIRCH_WORKSPACE_SUBDIR}/\n`));
  }

  const config = new ConfigManager(workspaceRoot);
  const existing = config.load();

  if (existing !== null) {
    console.log(chalk.yellow('  ⚠ .airch/config.yaml already exists; overwriting.\n'));
  }

  config.init(projectName, existing?.uiStack);
  console.log(chalk.green('  ✓ Created .airch/config.yaml'));

  copyTemplates(workspaceRoot);
  console.log(chalk.green('  ✓ Copied templates/*'));

  const projectType = detectProjectType(targetPath);
  copyCursorBundle(workspaceRoot, projectType);

  const cursorDir = path.join(workspaceRoot, '.cursor');
  const uiStackFromConfig = config.load()?.uiStack;
  const uiStackDetected = detectUiStack(workspaceRoot);
  const uiStackRaw = uiStackFromConfig ?? uiStackDetected ?? null;
  if (uiStackRaw !== null) {
    const skillStack = mapToSkillStack(uiStackRaw);
    writeUiStackRule(cursorDir, skillStack);
    copyUiStackGuidelines(cursorDir, skillStack);
    console.log(chalk.green('  ✓ Wrote .cursor/rules/ui-stack.mdc (UI stack: ' + skillStack + ')'));
  }

  console.log(chalk.green('  ✓ Copied .cursor/* (stack: ' + (projectType === 'unknown' ? 'none detected' : projectType) + ')'));
  console.log('');
}

async function runWizard(targetPath: string): Promise<{ targetPath: string; projectName: string }> {
  if (!process.stdin.isTTY) {
    console.log(chalk.yellow('  Wizard skipped (non-TTY). Using current directory and default name.\n'));
    const cwd = process.cwd();
    return { targetPath: path.resolve(cwd), projectName: path.basename(cwd) };
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const defaultName = path.basename(targetPath);

  const projectName = await question(rl, 'Project name', defaultName);
  const pathAnswer = await question(rl, 'Target path', targetPath);
  const resolvedPath = path.resolve(pathAnswer);

  rl.close();
  return { targetPath: resolvedPath, projectName };
}

export function registerInitCommand(program: Command): void {
  program
    .command('init [path]')
    .description('Initialize airch in the current or given directory')
    .option('-n, --name <name>', 'Project name (default: directory name)')
    .option('-w, --workspace <path>', 'Target directory (same as path argument)')
    .option('--wizard', 'Run interactive setup wizard')
    .action(async (pathArg: string | undefined, options: { name?: string; workspace?: string; wizard?: boolean }) => {
      const targetPath = path.resolve(
        options.workspace ?? pathArg ?? process.cwd()
      );
      const projectNameOption = options.name;

      console.log(chalk.bold('\n  Initializing airch\n'));

      let finalPath = targetPath;
      let finalName: string;

      if (options.wizard) {
        const result = await runWizard(targetPath);
        finalPath = result.targetPath;
        finalName = result.projectName;
      } else {
        finalName = projectNameOption ?? path.basename(finalPath);
      }

      runInit(finalPath, finalName);
    });

  program
    .command('onboard')
    .description('Interactive setup: project name and target path, then initialize (recommended for first-time setup)')
    .action(async () => {
      const cwd = path.resolve(process.cwd());
      console.log(chalk.bold('\n  airch onboard\n'));

      const result = await runWizard(cwd);
      runInit(result.targetPath, result.projectName);
    });
}
