const inquirer = require('inquirer');
const chalk = require('chalk');
const path = require('path');
const os = require('os');
const config = require('../utils/config');

async function initCommand() {
  console.log(chalk.blue('🚀 Initializing Project Manager...'));
  console.log('');

  // Check if config already exists
  if (await config.exists()) {
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: 'Configuration already exists. Do you want to overwrite it?',
        default: false,
      },
    ]);

    if (!overwrite) {
      console.log(chalk.yellow('Configuration initialization cancelled.'));
      return;
    }
  }

  // Prompt for configuration
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'editor',
      message: 'What is your preferred editor?',
      default: 'code',
      validate: (input) => {
        if (!input.trim()) {
          return 'Editor cannot be empty';
        }
        return true;
      },
    },
    {
      type: 'input',
      name: 'basePath',
      message: 'Where are your projects located?',
      default: path.join(os.homedir(), 'Developer', 'projects'),
      validate: (input) => {
        if (!input.trim()) {
          return 'Base path cannot be empty';
        }
        return true;
      },
    },
  ]);

  // Create configuration
  const configuration = {
    editor: answers.editor.trim(),
    basePaths: [config.expandPath(answers.basePath.trim())],
    aliases: {},
    projects: {},
  };

  // Save configuration
  const success = await config.save(configuration);

  if (success) {
    console.log('');
    console.log(chalk.green('✓ Configuration saved successfully!'));
    console.log('');
    console.log(chalk.cyan('Configuration:'));
    console.log(`  Editor: ${chalk.white(configuration.editor)}`);
    console.log(`  Base Path: ${chalk.white(configuration.basePaths[0])}`);
    console.log('');
    console.log(chalk.yellow('Next steps:'));
    console.log('  • Use ' + chalk.white('pm list') + ' to see available projects');
    console.log('  • Use ' + chalk.white('pm open <project>') + ' to open a project');
    console.log('  • Use ' + chalk.white('pm alias add <name> <path>') + ' to add aliases');
  } else {
    console.log(chalk.red('✗ Failed to save configuration'));
    process.exit(1);
  }
}

module.exports = initCommand;
