const { AndroidConfig, withAndroidManifest } = require('@expo/config-plugins');

// Persist this setting through EAS prebuild; Android has no equivalent Expo
// app.json property for the activity's resizability.
module.exports = function withResizableActivity(config) {
  return withAndroidManifest(config, (config) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults);
    activity.$['android:resizeableActivity'] = 'true';
    return config;
  });
};
