const chalk = require('chalk');
const config = require('../../utils/config');

async function removeAlias(alias) {
  console.log(chalk.blue(`Removing alias: ${alias}`));

  // Check if config exists
  if (!(await config.exists())) {
    console.log(chalk.red('✗ Configuration not found. Please run ' + chalk.white('pm init') + ' first.'));
    return;
  }

  try {
    // Check if alias exists
    const aliases = await config.getAliases();
    if (!aliases[alias]) {
      console.log(chalk.red(`✗ Alias "${alias}" does not exist`));
      return;
    }

    const aliasPath = aliases[alias];

    // Remove alias
    const success = await config.removeAlias(alias);

    if (success) {
      console.log(chalk.green(`✓ Alias "${alias}" removed successfully!`));
      console.log(chalk.gray(`  Was pointing to: ${aliasPath}`));
    } else {
      console.log(chalk.red('✗ Failed to remove alias'));
    }
  } catch (error) {
    console.error(chalk.red('✗ Error removing alias:'), error.message);
  }
}

module.exports = removeAlias;
