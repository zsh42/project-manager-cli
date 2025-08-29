const chalk = require('chalk');
const config = require('../utils/config');
const projectFinder = require('../utils/projectFinder');

async function listCommand() {
  console.log(chalk.blue('📂 Available Projects'));
  console.log('');

  // Check if config exists
  if (!(await config.exists())) {
    console.log(chalk.red('✗ Configuration not found. Please run ' + chalk.white('pm init') + ' first.'));
    return;
  }

  try {
    const projects = await projectFinder.findProjects();

    if (projects.length === 0) {
      console.log(chalk.gray('No projects found.'));
      console.log('');
      console.log(chalk.yellow('Tips:'));
      console.log('  • Check your base paths in configuration');
      console.log('  • Add project aliases with: ' + chalk.white('pm alias add <name> <path>'));
      console.log('  • Run ' + chalk.white('pm config') + ' to see current configuration');
      return;
    }

    // Group projects by type
    const aliases = projects.filter((p) => p.type === 'alias');
    const regularProjects = projects.filter((p) => p.type === 'project');

    // Display aliases
    if (aliases.length > 0) {
      console.log(chalk.yellow('Aliases:'));
      const maxNameLength = Math.max(...aliases.map((p) => p.name.length));

      for (const project of aliases.sort((a, b) => a.name.localeCompare(b.name))) {
        const paddedName = project.name.padEnd(maxNameLength);
        console.log(`  ${chalk.cyan(paddedName)} → ${chalk.gray(project.path)}`);
      }
      console.log('');
    }

    // Display regular projects
    if (regularProjects.length > 0) {
      console.log(chalk.yellow('Projects:'));
      const maxNameLength = Math.max(...regularProjects.map((p) => p.name.length));

      for (const project of regularProjects.sort((a, b) => a.name.localeCompare(b.name))) {
        const paddedName = project.name.padEnd(maxNameLength);
        console.log(`  ${chalk.white(paddedName)} → ${chalk.gray(project.path)}`);
      }
      console.log('');
    }

    console.log(chalk.gray(`Total: ${aliases.length} aliases, ${regularProjects.length} projects`));
    console.log('');
    console.log(chalk.cyan('Usage:'));
    console.log('  ' + chalk.white('pm open <name>') + ' or ' + chalk.white('pmo <name>') + ' to open a project');
  } catch (error) {
    console.error(chalk.red('✗ Error listing projects:'), error.message);
  }
}

module.exports = listCommand;
