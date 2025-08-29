const inquirer = require('inquirer');
const chalk = require('chalk');
const config = require('../utils/config');
const projectFinder = require('../utils/projectFinder');
const projectOpener = require('../utils/projectOpener');

async function openCommand(name) {
  console.log(chalk.blue(`🔍 Looking for project: ${name}`));

  // Check if config exists
  if (!(await config.exists())) {
    console.log(chalk.red('✗ Configuration not found. Please run ' + chalk.white('pm init') + ' first.'));
    return;
  }

  try {
    // First, try to find exact match
    let project = await projectFinder.findExactProject(name);

    if (project) {
      console.log(chalk.green(`✓ Found exact match: ${project.name} (${project.type})`));
      await projectOpener.openProject(project.path);
      return;
    }

    // If no exact match, search for partial matches
    const projects = await projectFinder.findProjectByName(name);

    if (projects.length === 0) {
      console.log(chalk.red(`✗ No projects found matching: ${name}`));
      console.log(chalk.gray('Use ' + chalk.white('pm list') + ' to see available projects'));
      return;
    }

    if (projects.length === 1) {
      project = projects[0];
      console.log(chalk.green(`✓ Found project: ${project.name} (${project.type})`));
      await projectOpener.openProject(project.path);
      return;
    }

    // Multiple matches found - show interactive menu
    console.log(chalk.yellow(`Found ${projects.length} projects matching "${name}":`));
    console.log('');

    const choices = projects.map((project) => ({
      name: `${project.name} (${chalk.gray(project.type)}) - ${chalk.dim(project.path)}`,
      value: project,
      short: project.name,
    }));

    choices.push({
      name: chalk.red('Cancel'),
      value: null,
    });

    const { selectedProject } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedProject',
        message: 'Select a project to open:',
        choices,
        pageSize: Math.min(choices.length, 10),
      },
    ]);

    if (selectedProject) {
      console.log('');
      await projectOpener.openProject(selectedProject.path);
    } else {
      console.log(chalk.yellow('Operation cancelled.'));
    }
  } catch (error) {
    console.error(chalk.red('✗ Error opening project:'), error.message);
    process.exit(1);
  }
}

module.exports = openCommand;
