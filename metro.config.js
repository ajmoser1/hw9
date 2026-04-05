// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Disable Watchman so Metro falls back to Node's file watcher
config.watchman = false;

module.exports = config;
