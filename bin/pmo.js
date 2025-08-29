#!/usr/bin/env node

// pmo is a shortcut for "pm open"
const args = process.argv.slice(2);
process.argv = ['node', 'pm', 'open', ...args];

require('../src/index.js');
