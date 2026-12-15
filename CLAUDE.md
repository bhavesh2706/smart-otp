# CLAUDE.md — agent instructions for react-native-smart-otp

You are working on **`react-native-smart-otp`**, a production, **zero-runtime-dependency**
React Native / Expo OTP/PIN input library. **Act as a senior React Native engineer.**

## Read this first

Read **[PROJECT_STATE.md](PROJECT_STATE.md)** before any non-trivial work — architecture,
feature set, iOS Podfile fix, packaging, quality gates, publish flow, and dead ends.
Don't re-derive what's already documented there.

## How to work here (non-negotiable)

1. **No regressions.** Verify new behavior **and** previously-working flows before declaring done.
2. **Senior-level diagnosis.** State the platform limitation / trade-off, pick one direction, implement.
3. **Verify every time:** `npm run typecheck` + `npm test` from the **repo root** (not `example/`).
   For UI/native changes, also run the example on **Android device** and **iOS simulator**.
4. **Zero required runtime deps.** New props are **opt-in** and **backward-compatible** — defaults
   preserve current behavior. Add a meaningful unit test per feature.
5. **Native isolation.** JS must degrade gracefully when TurboModules are absent (Expo Go, web).
6. **Don't revert working fixes:** iOS `ExpoModulesJSI` Podfile embed (Expo SDK 57+/59); no
   `patch-package` for expo-modules-jsi. Keep TypeScript on 6.x and ESLint on 9.x until
   `typescript-eslint` / `eslint-plugin-react` support TS 7 / ESLint 10.

## Quick commands

```sh
# Library gates (repo root)
npm run typecheck && npm test && npm run build && npm run size

# Example app
cd example && npm install
npm run android                    # Expo: boot emulator if needed, adb reverse, install
npm run android:cli                # Gradle assemble + adb install -r (same APK)
npm run ios                        # iPhone 17 Pro simulator (default)
npm run start                      # Metro dev client (JS-only changes)

# iOS after native/pod changes
cd example/ios && pod install && cd .. && npm run ios
```

Metro default port: **8081**. Example package: `com.smartotp.example`.

## Docs & releases

- README layout follows **react-native-smart-dropdown** (Preview → Features → Install → Recipes → Full prop reference).
- Demo GIFs: `docs/demo/*.gif` with **raw GitHub URLs** in README (npmjs.com cannot serve repo-relative paths).
- After README changes on an already-published version: `npm version patch && npm publish`.
- **Only commit when the user explicitly asks.** Provide commit message text when they request it.

## When unsure

Prefer minimal, isolated changes. Ask before large refactors (e.g. splitting `SmartOTPInput.tsx`).
See [ROADMAP.md](ROADMAP.md) for planned work (`useOtpController`, `<OtpResendTimer>`, group separators).
