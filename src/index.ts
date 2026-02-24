import { Command } from 'commander';
import { registerInitCommand } from './commands/init.js';

const program = new Command();

program
  .name('airch')
  .description('Structured agentic development workflow for Cursor')
  .version('0.1.0');

registerInitCommand(program);

await program.parseAsync(process.argv);
