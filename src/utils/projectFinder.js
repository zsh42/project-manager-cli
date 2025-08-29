const fs = require('fs-extra');
const path = require('path');
const config = require('./config');

class ProjectFinder {
  async findProjects() {
    const configuration = await config.load();
    const basePaths = configuration.basePaths || [];
    const aliases = configuration.aliases || {};

    const projects = new Map();

    // Add aliases first
    for (const [alias, projectPath] of Object.entries(aliases)) {
      const expandedPath = config.expandPath(projectPath);
      if (await fs.pathExists(expandedPath)) {
        projects.set(alias, {
          name: alias,
          path: expandedPath,
          type: 'alias',
        });
      }
    }

    // Search in base paths (max 2 levels deep)
    for (const basePath of basePaths) {
      const expandedBasePath = config.expandPath(basePath);

      if (await fs.pathExists(expandedBasePath)) {
        // Level 1: Direct children
        const level1Dirs = await this.getDirectories(expandedBasePath);
        for (const dir of level1Dirs) {
          const dirName = path.basename(dir);
          if (!projects.has(dirName)) {
            projects.set(dirName, {
              name: dirName,
              path: dir,
              type: 'project',
            });
          }
        }

        // Level 2: Grandchildren
        for (const level1Dir of level1Dirs) {
          const level2Dirs = await this.getDirectories(level1Dir);
          for (const dir of level2Dirs) {
            const dirName = path.basename(dir);
            if (!projects.has(dirName)) {
              projects.set(dirName, {
                name: dirName,
                path: dir,
                type: 'project',
              });
            }
          }

          // Level 3: Great-grandchildren
          for (const level2Dir of level2Dirs) {
            const level3Dirs = await this.getDirectories(level2Dir);
            for (const dir of level3Dirs) {
              const dirName = path.basename(dir);
              if (!projects.has(dirName)) {
                projects.set(dirName, {
                  name: dirName,
                  path: dir,
                  type: 'project',
                });
              }
            }
          }
        }
      }
    }

    return Array.from(projects.values());
  }

  async getDirectories(dirPath) {
    try {
      const items = await fs.readdir(dirPath, { withFileTypes: true });
      return items
        .filter((item) => item.isDirectory() && !item.name.startsWith('.'))
        .map((item) => path.join(dirPath, item.name));
    } catch (error) {
      return [];
    }
  }

  async findProjectByName(name) {
    const projects = await this.findProjects();
    return projects.filter((project) => project.name.toLowerCase().includes(name.toLowerCase()));
  }

  async findExactProject(name) {
    const projects = await this.findProjects();
    return projects.find((project) => project.name.toLowerCase() === name.toLowerCase());
  }
}

module.exports = new ProjectFinder();
