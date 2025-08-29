const chalk = require('chalk');
const config = require('../utils/config');

async function configCommand(key, value) {
  // Check if config exists
  if (!(await config.exists())) {
    console.log(chalk.red('✗ Configuration not found. Please run ' + chalk.white('pm init') + ' first.'));
    return;
  }

  try {
    // If no arguments, show entire config
    if (!key) {
      console.log(chalk.blue('📋 Current Configuration'));
      console.log('');

      const configuration = await config.load();

      console.log(chalk.yellow('Editor:'));
      console.log(`  ${chalk.white(configuration.editor)}`);
      console.log('');

      console.log(chalk.yellow('Base Paths:'));
      for (const basePath of configuration.basePaths) {
        console.log(`  ${chalk.white(basePath)}`);
      }
      console.log('');

      console.log(chalk.yellow('Aliases:'));
      const aliases = configuration.aliases || {};
      if (Object.keys(aliases).length === 0) {
        console.log(chalk.gray('  No aliases configured'));
      } else {
        const maxAliasLength = Math.max(...Object.keys(aliases).map((alias) => alias.length));
        for (const [alias, path] of Object.entries(aliases)) {
          const paddedAlias = alias.padEnd(maxAliasLength);
          console.log(`  ${chalk.cyan(paddedAlias)} → ${chalk.white(path)}`);
        }
      }
      console.log('');

      console.log(chalk.gray(`Config file: ${config.configPath}`));
      return;
    }

    // If key but no value, show specific config value
    if (!value) {
      const configuration = await config.load();
      const configValue = configuration[key];

      if (configValue === undefined) {
        console.log(chalk.red(`✗ Configuration key "${key}" not found`));
        console.log('');
        console.log(chalk.yellow('Available keys:'));
        console.log('  • editor');
        console.log('  • basePaths');
        return;
      }

      console.log(chalk.blue(`Configuration: ${key}`));
      if (Array.isArray(configValue)) {
        for (const item of configValue) {
          console.log(`  ${chalk.white(item)}`);
        }
      } else {
        console.log(`  ${chalk.white(configValue)}`);
      }
      return;
    }

    // Set configuration value
    if (key === 'editor') {
      const success = await config.set('editor', value);
      if (success) {
        console.log(chalk.green(`✓ Editor set to: ${value}`));
      } else {
        console.log(chalk.red('✗ Failed to update configuration'));
      }
    } else if (key === 'basePath' || key === 'basePaths') {
      const expandedPath = config.expandPath(value);
      const configuration = await config.load();
      configuration.basePaths = [expandedPath];
      const success = await config.save(configuration);

      if (success) {
        console.log(chalk.green(`✓ Base path set to: ${expandedPath}`));
      } else {
        console.log(chalk.red('✗ Failed to update configuration'));
      }
    } else {
      console.log(chalk.red(`✗ Unknown configuration key: ${key}`));
      console.log('');
      console.log(chalk.yellow('Available keys:'));
      console.log('  • editor');
      console.log('  • basePath');
    }
  } catch (error) {
    console.error(chalk.red('✗ Error managing configuration:'), error.message);
  }
}

module.exports = configCommand;
