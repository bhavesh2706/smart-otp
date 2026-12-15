# PROJECT_STATE.md — react-native-smart-otp

_Last updated: 2026-12-15 (Android AGP 9 install path)_

Source of truth for agents and contributors. Design rationale:
[`deep-research-report.md`](deep-research-report.md). Milestone checklist:
[`ROADMAP.md`](ROADMAP.md). Shorter snapshot: [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

---

## Identity

| | |
|---|---|
| **npm** | [`react-native-smart-otp`](https://www.npmjs.com/package/react-native-smart-otp) |
| **GitHub** | [`bhavesh2706/smart-otp`](https://github.com/bhavesh2706/smart-otp) |
| **Published** | `1.0.1` on npm (npm account `bhavesh2706`) |
| **License** | MIT |
| **Runtime deps** | **Zero required.** Optional peer: `@react-native-clipboard/clipboard` |

**README on npm** may lag GitHub until a patch publish (`npm version patch && npm publish`).
Use **raw GitHub URLs** for demo GIFs in README so they render on npmjs.com:

`https://raw.githubusercontent.com/bhavesh2706/smart-otp/main/docs/demo/<file>.gif`

**Demo video:** [YouTube Shorts](https://www.youtube.com/shorts/lDG87x_tpe8)

**Sibling package (docs pattern):** [`react-native-smart-dropdown`](https://github.com/bhavesh2706/SmartDropDown) — same README layout (Preview → Features → Install → Quick start → Recipes → Full prop reference).

---

## TL;DR

- **v1.0 shipped** + v1.1 add-ons (i18n, `onVerify`, dynamic themes, keyboard blur, tap-to-edit, caret).
- **140 tests**, all green. Core **4.71 kB** brotli / full API **6.86 kB** (limits 5 / 8 kB).
- **Toolchain (2026-12):** React Native **0.89.0**, React **19.3.0**, Expo SDK **59** (example).
- **Device-verified** (pre-0.89): Android physical + emulator, iOS iPhone 17 Pro simulator. Re-verify after SDK 59 native rebuild.
- **Example app:** 10-section kitchen sink in [`example/App.tsx`](example/App.tsx); platform GIFs in [`docs/demo/`](docs/demo/) and [`example/assets/demo/`](example/assets/demo/).

---

## Architecture (do not re-litigate)

1. **Single hidden `TextInput`** behind decorative cells — iOS `oneTimeCode` and Android `sms-otp` fill all cells atomically; one accessible field for VoiceOver/TalkBack.
2. **Android only:** Kotlin TurboModule (SMS Retriever + User Consent). No SMS permissions. Autolinks in dev builds.
3. **iOS:** **No native module** — Apple delivers OTP via keyboard autofill only.
4. **Graceful degradation:** Missing native modules / Expo Go → hooks inert, `isSupported` false, never throw.
5. **New Architecture** (Fabric / TurboModules) is the primary target; JS surface works without native.

---

## Toolchain (2026-12)

| Layer | Version |
|---|---|
| React | 19.3.0 |
| React Native | 0.89.0 |
| Expo SDK (example) | 59 (`~59.0.1`) |
| TypeScript | **6.0.3** (strict) — do **not** bump to 7 until `typescript-eslint` supports it |
| ESLint | **9.39.5** flat config — do **not** bump to 10 until `eslint-plugin-react` supports it |
| Jest | 30.5 |
| Testing Library | 14.1 |
| Builder | react-native-builder-bob 0.44 (CJS + ESM + d.ts) |
| Node (CI) | **22** (RN 0.89 minimum) |
| Android SMS GMS | `play-services-auth-api-phone:18.3.1` (Kotlin 2.3 OK on RN 0.89) |

**Held back on purpose:** TypeScript 7, ESLint 10, semantic-release 26 (beta rewrite).

---

## Quality gates (run from repo root)

```sh
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run format      # prettier --check
npm test            # jest — 140 tests
npm run build       # bob
npm run size        # size-limit
```

For native or example changes, verify **both** platforms:

```sh
cd example && npm run android   # device or emulator
cd example && npm run ios       # iPhone 17 Pro simulator (default script)
```

Optional: `cd example/android && ./gradlew :app:assembleDebug`

---

## Example app

- **Path:** `example/` — links library from `../src` via Metro (`file:..` in package.json).
- **Scripts:** `npm run android` (Expo `run:android`, boots emulator + `adb reverse` if needed), `npm run android:cli` (React Native CLI), `npm run ios` (targets `"iPhone 17 Pro"`), `npm run start`, `npm run web`.
- **Android / AGP 9 (RN 0.89):** keep `android.builtInKotlin=false` and `android.newDsl=false` in `example/android/gradle.properties` so Expo SDK 59 modules still apply `kotlin-android` and `libraryVariants`. `MainActivity.kt` must use the two-arg `DefaultReactActivityDelegate` (no `fabricEnabled`). Do **not** patch `expo-constants` in `node_modules`. Expo Go cannot install this app — use a dev client (`npm run android`).
- **10 sections:** Verify · Ref API · Masked PIN · Alphanumeric · Placeholder/Minimal · Theme switcher · Live toggles · Resend timer · Custom cells · Autofill/capabilities.
- **Demo gallery:** `DemoGallery` at top of `App.tsx` shows platform GIFs.

### iOS dev client — critical Podfile fix (Expo SDK 57+, verify on 59)

Without embedding `ExpoModulesJSI.framework`, the app **crashes at launch** (DYLD) on Expo SDK 57. Keep the Podfile hook until confirmed unnecessary on SDK 59.

`example/ios/Podfile` `post_install` patches the CocoaPods embed script to add:

```ruby
install_framework "${PODS_XCFRAMEWORKS_BUILD_DIR}/ExpoModulesJSI/ExpoModulesJSI.framework"
```

After native dep changes: `cd example/ios && pod install`, then `npm run ios`.

### Removed / do not re-add

- **`patch-package` / `expo-modules-jsi` patch** — was machine-specific build artifacts; fix is the Podfile hook above.
- **`seaculum` URLs** — rebrand complete; use `bhavesh2706/smart-otp` everywhere.

---

## Repository layout

```
src/              library (components, hooks, themes, utils, native bridge)
android/          Kotlin TurboModule (SMS)
example/          Expo kitchen-sink (ios/, android/, assets/demo/)
docs/demo/        README GIFs (must be on GitHub main for raw URLs)
app.plugin.js     Expo config plugin (optional in app.json)
.github/          CI, release, templates
```

---

## Public API surface (high level)

- **Component:** `SmartOTPInput`, `OTPCell`, `SmartOTPProvider`
- **Hooks:** `useCountdown`, `useClipboardPaste`, `useSmsRetriever`, `useSmsHash`, `useOtpAutofill`, `useOtpCapabilities`, `useReduceMotion`, `useOtpFeedback`
- **Themes:** `getOutlinedTheme`, `getFilledTheme`, `getMinimalTheme`, `createTheme`, `resolveTheme`, `themeDefaults`
- **Utils:** `sanitizeOTP`, `toCells`, `extractOTP`, `stripHoles`
- **Native:** `SmartOtp`, `isSmsRetrieverSupported`, `getOtpCapabilities`

Full prop tables: [README.md § Full prop reference](README.md#full-prop-reference).

---

## Publishing

```sh
# From repo root — all gates must pass
npm test && npm run build && npm run size
npm version patch   # or minor/major
npm publish
git push && git push --tags
```

Logged-in npm user: `bhavesh2706`. Package ships `src/`, `lib/`, `android/`, `app.plugin.js` (not `docs/` — GIFs live on GitHub for README only).

---

## Known limitations / dead ends

| Topic | Note |
|---|---|
| iOS SMS reading | Not possible; use `oneTimeCode` only |
| Expo Go | Android SMS + clipboard native paths inert |
| Android edge-to-edge + keyboard | `keyboardDidHide` may not fire; caret persists until blur (documented) |
| iOS custom fonts | Use weighted `fontFamily`; leave `fontWeight` undefined |
| Hosted CI Android Gradle | Run locally; not always on GitHub runner |

Do **not** add required runtime dependencies without explicit discussion.

---

## Recent history

### 2026-12
1. Toolchain upgrade: RN **0.86 → 0.89**, React **19.3**, Expo SDK **59**.
2. RN 0.89 Strict TypeScript fixes: `TextInputInstance` ref, immutable `TextStyle`, event listener casts.
3. Play Services phone API → **18.3.1** (Kotlin 2.3 on RN 0.89).
4. CI Node **20 → 22**. Held: TS 7, ESLint 10, semantic-release 26.

### 2026-07
1. Platform demo GIFs + README Preview / YouTube / smart-dropdown layout.
2. Rebrand → `bhavesh2706/smart-otp`; iOS `ExpoModulesJSI` Podfile embed.
3. npm publish **`1.0.0`** then **`1.0.1`** (README refresh).

---

## Agent quick reference

Read **[CLAUDE.md](CLAUDE.md)** for working agreement. Non-negotiables:

- No regressions; verify old flows after changes.
- `tsc --noEmit` + `jest` from **repo root** before done.
- UI/native changes: verify on **real Android device** and **iOS simulator** when touching example or native code.
- Opt-in, backward-compatible props only; unit test per feature.
- Minimal diffs; match existing code style.
