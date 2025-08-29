const { Command } = require('commander');
const chalk = require('chalk');
const pkg = require('../package.json');

// Import commands
const initCommand = require('./commands/init');
const openCommand = require('./commands/open');
const listCommand = require('./commands/list');
const configCommand = require('./commands/config');

const program = new Command();

program
  .name('pm')
  .description('Project Manager - A powerful CLI tool for managing and opening projects quickly')
  .version(pkg.version, '-v, --version', 'display version number');

// Add commands
program.command('init').description('Initialize project manager configuration').action(initCommand);

program.command('open <name>').description('Open a project by name or alias').action(openCommand);

program
  .command('alias')
  .description('Manage project aliases')
  .addCommand(
    new Command('add')
      .description('Add a new project alias')
      .argument('<alias>', 'alias name')
      .argument('<path>', 'project path')
      .action(require('./commands/alias/add'))
  )
  .addCommand(
    new Command('remove')
      .description('Remove a project alias')
      .argument('<alias>', 'alias name')
      .action(require('./commands/alias/remove'))
  )
  .addCommand(new Command('list').description('List all project aliases').action(require('./commands/alias/list')));

program.command('list').description('List all projects and aliases').action(listCommand);

program
  .command('config')
  .description('Manage configuration')
  .argument('[key]', 'configuration key to get/set')
  .argument('[value]', 'value to set')
  .action(configCommand);

// Custom help
program.on('--help', () => {
  console.log('');
  console.log(chalk.yellow('Examples:'));
  console.log('  $ pm init                    # Initialize configuration');
  console.log('  $ pm open my-project         # Open project by name or alias');
  console.log('  $ pmo my-project             # Shortcut for pm open');
  console.log('  $ pm alias add proj ~/path   # Add project alias');
  console.log('  $ pm alias remove proj       # Remove alias');
  console.log('  $ pm alias list              # List all aliases');
  console.log('  $ pm list                    # List all projects');
  console.log('  $ pm config editor code      # Set default editor');
  console.log('  $ pm config                  # Show configuration');
  console.log('');
  console.log(chalk.cyan('Visit: https://github.com/your-username/project-manager'));
});

// Handle unknown commands
program.on('command:*', () => {
  console.error(chalk.red(`Invalid command: ${program.args.join(' ')}`));
  console.log('See --help for a list of available commands.');
  process.exit(1);
});

// Parse arguments
program.parse();

// Show help if no arguments provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
