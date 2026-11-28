// Metro needs to see the monorepo root so workspace packages resolve from
// source (each package's `main` points at its TypeScript entry).
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Production builds ship without console output. Source maps are already off
// for the web export; this removes the remaining debugging breadcrumbs so the
// shipped bundle exposes as little as possible in the browser's devtools.
config.transformer.minifierConfig = {
  ...(config.transformer.minifierConfig ?? {}),
  compress: { drop_console: true, drop_debugger: true },
};

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = config;
