# Project Status — react-native-smart-otp

_Last updated: 2026-12-15_

**Full agent/contributor context:** [PROJECT_STATE.md](PROJECT_STATE.md)  
**Agent working agreement:** [CLAUDE.md](CLAUDE.md)

## TL;DR

- **Shipped:** v1.0 + v1.1 add-ons (i18n, `onVerify`, dynamic themes, tap-to-edit, caret).
- **npm:** [`react-native-smart-otp@1.0.1`](https://www.npmjs.com/package/react-native-smart-otp) published (local toolchain upgraded; next publish TBD).
- **Toolchain:** RN **0.89** · React **19.3** · Expo SDK **59** · Node 22 CI.
- **Tests:** 140 passing · **Bundle:** 4.71 kB core / 6.86 kB full (brotli).
- **Docs:** README aligned with smart-dropdown; platform GIFs + [YouTube demo](https://www.youtube.com/shorts/lDG87x_tpe8).

## Quality gates

| Gate | Status |
| --- | --- |
| `tsc --noEmit` | ✅ |
| ESLint (flat) | ✅ |
| Prettier | ✅ |
| Jest (140 tests) | ✅ |
| `bob build` | ✅ |
| `size-limit` | ✅ 4.71 / 6.86 kB |
| Example Android + iOS (post-0.89) | ⬜ re-verify after native rebuild |

## Outstanding (non-blocking)

- Commit/push toolchain upgrade; re-verify example on Android + iOS; publish patch/minor when ready.
- ROADMAP M9+ (`useOtpController`, `<OtpResendTimer>`, group separators) — see [ROADMAP.md](ROADMAP.md).
- Optional: hosted docs site, Detox/Maestro E2E.

## Repository layout

```
src/            library source
android/        Kotlin SMS TurboModule
example/        Expo kitchen-sink (Podfile ExpoModulesJSI fix)
docs/demo/      README platform GIFs
app.plugin.js   Expo config plugin
```
