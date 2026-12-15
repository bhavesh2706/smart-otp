# Contributing to react-native-smart-otp

Thanks for helping improve the library. Keep changes focused, backward-compatible, and lean on dependencies.

## Development setup

```sh
git clone https://github.com/bhavesh2706/smart-otp.git
cd smart-otp
npm install
```

### Example app

[`example/`](example/) links the library from `../src` via Metro — JS edits hot-reload without a native rebuild.

```sh
cd example
npm install

# Full feature set (Android SMS, clipboard, New Architecture):
npm run android
npm run ios

# JS-only (themes, timer, iOS oneTimeCode):
npm run start
npm run web
```

**Android SMS** needs a development build (`expo run:android`), not Expo Go.

**iOS (Expo SDK 59):** the example `Podfile` embeds `ExpoModulesJSI.framework` in `post_install` (needed since SDK 57). Without it the dev client can crash at launch. After native dependency changes:

```sh
cd example/ios && pod install && cd ..
npm run ios
```

See [example/README.md](example/README.md) for what the demo covers.

## Quality gates

Run from the **repo root** before opening a PR (mirrors CI):

```sh
npm run typecheck   # tsc --noEmit, strict
npm run lint        # eslint
npm run format      # prettier --check
npm test            # jest
npm run build       # react-native-builder-bob
npm run size        # size-limit (core ≤ 5 kB / full ≤ 8 kB brotli)
```

Auto-fix: `npm run lint -- --fix` and `npx prettier --write "src/**/*.{ts,tsx}"`.

For native or example changes, verify on **both** platforms:

```sh
cd example && npm run android
cd example && npm run ios
```

## Coding standards

- TypeScript **strict** — no `any`, no ignored errors.
- Functional components and hooks only.
- Business logic in hooks/utils, not UI components.
- Native code stays isolated; the JS surface **must degrade gracefully** when a module is absent.
- Every exported API needs a JSDoc comment.
- **No new required runtime dependencies** without discussion. Optional native features use optional peers and dynamic requires.
- Additive, backward-compatible APIs only — breaking changes need a major release.

## Tests

- Co-locate tests in `__tests__` next to the source.
- Unit-test pure logic; component-test UI with React Native Testing Library (await `render` / `fireEvent`).
- Mock native modules (`src/native/__mocks__`).
- New features and bug fixes need tests.

## Commits & releases

Use [Conventional Commits](https://www.conventionalcommits.org/). `semantic-release` derives version and changelog:

- `fix:` → patch
- `feat:` → minor
- `feat!:` / `BREAKING CHANGE:` → major

Examples: `feat(themes): add high-contrast variant`, `fix(sms): unregister receiver on consent denial`.

## Pull requests

1. Branch from `main`.
2. Keep the PR focused; describe motivation and trade-offs.
3. All quality gates green; update [README](README.md) when user-facing behavior changes.
4. Link related issues.

## Architecture notes

- Single hidden `TextInput` behind cells so platform autofill fills the code atomically.
- **No iOS native module** — SMS reading is not allowed; use keyboard `oneTimeCode`.
- Android SMS is a Kotlin TurboModule (`android/`) — Retriever + User Consent, no SMS permission.
- Prefer composition over configuration; do not reintroduce documented dead-ends (see [PROJECT_STATE.md](PROJECT_STATE.md) if present).

```
src/            library source
android/        Kotlin TurboModule (SMS)
example/        Expo kitchen-sink (links ../src)
docs/           README demo GIFs
app.plugin.js   Expo config plugin
```

## License

By contributing, you agree that your contributions are licensed under the MIT License.
