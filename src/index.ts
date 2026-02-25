import { createRequire } from 'node:module';
import { Command } from 'commander';
import { registerInitCommand } from './commands/init.js';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');

const program = new Command();

program
  .name('airch')
  .description('Structured agentic development workflow for Cursor')
  .version(pkg.version);

registerInitCommand(program);

await program.parseAsync(process.argv);
