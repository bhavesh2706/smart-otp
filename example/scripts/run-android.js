'use strict';

/**
 * Install + launch the example on Android via Expo (`npm run android`) or
 * React Native CLI (`npm run android:cli`).
 *
 * Expo SDK 59 + RN 0.89 need a running device/emulator and Metro reachable
 * at 10.0.2.2 via `adb reverse`. Without that, `expo run:android` can finish
 * the APK and still look "not installed" because Dev Launcher never loads.
 */
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const exampleRoot = path.resolve(__dirname, '..');
const useCli = process.argv.includes('--cli');
const extra = process.argv.slice(2).filter((a) => a !== '--cli');

function adb(args) {
  return spawnSync('adb', args, { encoding: 'utf8' });
}

function hasDevice() {
  const out = adb(['devices']).stdout || '';
  return out.split('\n').some((line) => /\tdevice(\s|$)/.test(line));
}

function ensureDevice() {
  if (hasDevice()) return;

  const sdk =
    process.env.ANDROID_HOME ||
    process.env.ANDROID_SDK_ROOT ||
    path.join(process.env.HOME, 'Library/Android/sdk');
  const emulatorBin = path.join(sdk, 'emulator', 'emulator');
  const avd = process.env.ANDROID_AVD || 'Pixel_9_Pro_XL';

  console.log(`No Android device attached. Starting emulator ${avd}…`);
  spawn(emulatorBin, ['-avd', avd, '-netdelay', 'none', '-netspeed', 'full'], {
    detached: true,
    stdio: 'ignore',
  }).unref();

  const deadline = Date.now() + 180000;
  while (!hasDevice()) {
    if (Date.now() > deadline) {
      console.error(
        'Timed out waiting for an Android emulator. Start one from Android Studio, then retry.'
      );
      process.exit(1);
    }
    spawnSync('sleep', ['2']);
  }

  while (Date.now() < deadline) {
    const boot = (adb(['shell', 'getprop', 'sys.boot_completed']).stdout || '').trim();
    if (boot === '1') break;
    spawnSync('sleep', ['2']);
  }
}

ensureDevice();
const reverse = adb(['reverse', 'tcp:8081', 'tcp:8081']);
if (reverse.status !== 0) {
  console.warn('adb reverse tcp:8081 failed — emulator may not reach Metro on the host.');
}

if (useCli) {
  // Expo examples do not ship `@react-native-community/cli`. Gradle install is
  // the reliable RN-CLI-equivalent and does not start a second Metro on 8081.
  const gradlew =
    process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  const gradle = spawnSync(
    gradlew,
    [':app:assembleDebug', '-x', 'lint', '-x', 'test', ...extra],
    {
      cwd: path.join(exampleRoot, 'android'),
      stdio: 'inherit',
      env: process.env,
      shell: process.platform === 'win32',
    }
  );
  if (gradle.status !== 0) process.exit(gradle.status ?? 1);
  const apk = path.join(
    exampleRoot,
    'android/app/build/outputs/apk/debug/app-debug.apk'
  );
  // `adb install -r` is more reliable than Gradle's installDebug (ddmlib
  // "Broken pipe" / insufficient-storage races while Expo Metro is attached).
  const install = adb(['install', '-r', '-d', apk]);
  process.stdout.write(install.stdout || '');
  if (install.status !== 0) {
    console.error(install.stderr || 'adb install failed');
    process.exit(install.status ?? 1);
  }
  adb(['reverse', 'tcp:8081', 'tcp:8081']);
  const launch = adb([
    'shell',
    'am',
    'start',
    '-a',
    'android.intent.action.VIEW',
    '-d',
    'exp+react-native-smart-otp-example://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081',
  ]);
  if (launch.status !== 0) {
    console.error(launch.stderr || launch.stdout);
    process.exit(launch.status ?? 1);
  }
  console.log('Installed and launched com.smartotp.example via Gradle.');
  process.exit(0);
}

const result = spawnSync('npx', ['expo', 'run:android', ...extra], {
  cwd: exampleRoot,
  stdio: 'inherit',
  env: process.env,
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
