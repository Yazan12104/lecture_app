const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// PDF.js ships as plain browser scripts. They are bundled as text assets and
// copied into the WebView cache the first time a document is opened.
config.resolver.assetExts.push('txt');

module.exports = config;
