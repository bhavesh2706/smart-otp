/**
 * Lets `npx react-native run-android` find the Expo-generated native projects
 * the same way `npx expo run:android` does. iOS paths stay Expo's defaults.
 */
module.exports = {
  project: {
    android: {
      sourceDir: './android',
      appName: 'app',
      packageName: 'com.smartotp.example',
    },
    ios: {
      sourceDir: './ios',
    },
  },
};
