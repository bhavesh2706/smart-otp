/**
 * Autolinking for the Android SMS TurboModule.
 * iOS has no native module (Apple oneTimeCode only) — leave it unspecified
 * so CocoaPods / Expo iOS prebuild stay unchanged.
 */
module.exports = {
  dependency: {
    platforms: {
      android: {
        sourceDir: './android',
        packageImportPath: 'import com.smartotp.SmartOtpPackage;',
      },
    },
  },
};
