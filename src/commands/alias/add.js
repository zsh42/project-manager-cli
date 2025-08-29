const chalk = require('chalk');
const path = require('path');
const fs = require('fs-extra');
const config = require('../../utils/config');

async function addAlias(alias, projectPath) {
  console.log(chalk.blue(`Adding alias: ${alias} → ${projectPath}`));

  // Check if config exists
  if (!(await config.exists())) {
    console.log(chalk.red('✗ Configuration not found. Please run ' + chalk.white('pm init') + ' first.'));
    return;
  }

  try {
    // Expand and validate path
    const expandedPath = config.expandPath(projectPath);
    const absolutePath = path.resolve(expandedPath);

    // Check if path exists
    if (!(await fs.pathExists(absolutePath))) {
      console.log(chalk.red(`✗ Path does not exist: ${absolutePath}`));
      return;
    }

    // Check if path is a directory
    const stats = await fs.stat(absolutePath);
    if (!stats.isDirectory()) {
      console.log(chalk.red(`✗ Path is not a directory: ${absolutePath}`));
      return;
    }

    // Check if alias already exists
    const aliases = await config.getAliases();
    if (aliases[alias]) {
      console.log(chalk.yellow(`⚠ Alias "${alias}" already exists: ${aliases[alias]}`));
      console.log(chalk.yellow(`Overwriting with: ${absolutePath}`));
    }

    // Add alias
    const success = await config.addAlias(alias, absolutePath);

    if (success) {
      console.log(chalk.green(`✓ Alias "${alias}" added successfully!`));
      console.log(chalk.gray(`  ${alias} → ${absolutePath}`));
    } else {
      console.log(chalk.red('✗ Failed to add alias'));
    }
  } catch (error) {
    console.error(chalk.red('✗ Error adding alias:'), error.message);
  }
}

module.exports = addAlias;
