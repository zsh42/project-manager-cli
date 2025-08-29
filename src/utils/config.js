const fs = require('fs-extra');
const path = require('path');
const os = require('os');

const CONFIG_DIR = path.join(os.homedir(), '.pm');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG = {
  editor: 'code',
  basePaths: [path.join(os.homedir(), 'Developer', 'projects')],
  aliases: {},
  projects: {},
};

class ConfigManager {
  constructor() {
    this.configPath = CONFIG_FILE;
    this.configDir = CONFIG_DIR;
  }

  async ensureConfigDir() {
    await fs.ensureDir(this.configDir);
  }

  async exists() {
    return fs.pathExists(this.configPath);
  }

  async load() {
    try {
      if (await this.exists()) {
        const config = await fs.readJson(this.configPath);
        return { ...DEFAULT_CONFIG, ...config };
      }
      return { ...DEFAULT_CONFIG };
    } catch (error) {
      console.error('Error loading config:', error.message);
      return { ...DEFAULT_CONFIG };
    }
  }

  async save(config) {
    try {
      await this.ensureConfigDir();
      await fs.writeJson(this.configPath, config, { spaces: 2 });
      return true;
    } catch (error) {
      console.error('Error saving config:', error.message);
      return false;
    }
  }

  async init(options = {}) {
    const config = {
      ...DEFAULT_CONFIG,
      ...options,
    };

    return this.save(config);
  }

  async get(key) {
    const config = await this.load();
    if (key) {
      return config[key];
    }
    return config;
  }

  async set(key, value) {
    const config = await this.load();
    config[key] = value;
    return this.save(config);
  }

  async addAlias(alias, projectPath) {
    const config = await this.load();
    config.aliases[alias] = projectPath;
    return this.save(config);
  }

  async removeAlias(alias) {
    const config = await this.load();
    if (config.aliases[alias]) {
      delete config.aliases[alias];
      return this.save(config);
    }
    return false;
  }

  async getAliases() {
    const config = await this.load();
    return config.aliases || {};
  }

  expandPath(filePath) {
    if (filePath.startsWith('~/')) {
      return path.join(os.homedir(), filePath.slice(2));
    }
    return filePath;
  }
}

module.exports = new ConfigManager();
