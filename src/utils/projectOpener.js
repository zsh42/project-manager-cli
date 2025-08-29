const { spawn } = require('child_process');
const chalk = require('chalk');
const config = require('./config');

class ProjectOpener {
  async openProject(projectPath) {
    try {
      const configuration = await config.load();
      const editor = configuration.editor || 'code';

      console.log(chalk.blue(`Opening project: ${projectPath}`));
      console.log(chalk.gray(`Using editor: ${editor}`));

      // Change the current working directory to the project path
      try {
        process.chdir(projectPath);
        console.log(chalk.gray(`Terminal directory changed to: ${projectPath}`));
      } catch (chdirError) {
        console.log(chalk.yellow(`⚠ Could not change terminal directory: ${chdirError.message}`));
      }

      const child = spawn(editor, [projectPath], {
        detached: true,
        stdio: 'ignore',
        shell: process.platform === 'win32',
        cwd: projectPath, // Set working directory for the editor process
      });

      child.unref();

      console.log(chalk.green('✓ Project opened successfully!'));
      console.log(chalk.gray(`Current directory: ${process.cwd()}`));
      return true;
    } catch (error) {
      console.error(chalk.red('✗ Error opening project:'), error.message);
      return false;
    }
  }
}

module.exports = new ProjectOpener();
