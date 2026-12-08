module.exports = ({ config }) => {
  // Keep local Metro/LAN development working; store and preview builds use HTTPS.
  const profile = process.env.EAS_BUILD_PROFILE;
  const development = profile === 'development' || (!profile && process.env.NODE_ENV !== 'production');
  return {
    ...config,
    ios: {
      ...config.ios,
      infoPlist: {
        ...config.ios?.infoPlist,
        NSAppTransportSecurity: { ...config.ios?.infoPlist?.NSAppTransportSecurity, NSAllowsArbitraryLoads: development },
      },
    },
    android: { ...config.android, usesCleartextTraffic: development },
  };
};
