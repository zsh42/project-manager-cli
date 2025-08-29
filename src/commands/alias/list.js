const chalk = require('chalk');
const config = require('../../utils/config');

async function listAliases() {
  console.log(chalk.blue('📋 Project Aliases'));
  console.log('');

  // Check if config exists
  if (!(await config.exists())) {
    console.log(chalk.red('✗ Configuration not found. Please run ' + chalk.white('pm init') + ' first.'));
    return;
  }

  try {
    const aliases = await config.getAliases();

    if (Object.keys(aliases).length === 0) {
      console.log(chalk.gray('No aliases found.'));
      console.log('');
      console.log(chalk.yellow('Add an alias with: ' + chalk.white('pm alias add <name> <path>')));
      return;
    }

    const maxAliasLength = Math.max(...Object.keys(aliases).map((alias) => alias.length));

    for (const [alias, path] of Object.entries(aliases)) {
      const paddedAlias = alias.padEnd(maxAliasLength);
      console.log(`  ${chalk.cyan(paddedAlias)} → ${chalk.white(path)}`);
    }

    console.log('');
    console.log(chalk.gray(`Total aliases: ${Object.keys(aliases).length}`));
  } catch (error) {
    console.error(chalk.red('✗ Error listing aliases:'), error.message);
  }
}

module.exports = listAliases;
