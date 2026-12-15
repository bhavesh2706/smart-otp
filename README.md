# react-native-smart-otp

[![npm version](https://img.shields.io/npm/v/react-native-smart-otp.svg)](https://www.npmjs.com/package/react-native-smart-otp)
[![CI](https://github.com/bhavesh2706/smart-otp/actions/workflows/ci.yml/badge.svg)](https://github.com/bhavesh2706/smart-otp/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Focused **OTP / PIN input** for React Native (Expo & bare) on **iOS and Android**.

- One hidden `TextInput` behind visual cells — iOS `oneTimeCode` and Android `sms-otp` autofill every cell atomically
- Controlled / uncontrolled, masking, numeric & alphanumeric, tap-to-edit any cell, visible caret
- **Themes** (Outlined / Filled / Minimal) with light/dark, custom tokens, and `SmartOTPProvider`
- **Async verify** (`onVerify`) with loading → success / error animations (reduce-motion aware)
- **Autofill hooks** — Android SMS Retriever + User Consent, clipboard, unified `useOtpAutofill`
- Accessibility (single labelled field), Dynamic Type, RTL, i18n `labels`

This package is **not** an SMS gateway, auth SDK, or form library — it is the input UI plus platform autofill helpers.

**Lean deps:** runtime `dependencies` stay empty. Required peers are **`react`** and **`react-native`**. Optional peer: [`@react-native-clipboard/clipboard`](https://github.com/react-native-clipboard/clipboard) for clipboard autofill. Missing native modules degrade gracefully — they never throw.

**[npm](https://www.npmjs.com/package/react-native-smart-otp) · [GitHub](https://github.com/bhavesh2706/smart-otp) · [Issues](https://github.com/bhavesh2706/smart-otp/issues) · [Demo video](https://www.youtube.com/shorts/lDG87x_tpe8)**

## Preview

### Android

| Kitchen-sink | Verify (error shake) |
|:---:|:---:|
| ![Android overview](https://raw.githubusercontent.com/bhavesh2706/smart-otp/main/docs/demo/android-otp-demo-1.gif) | ![Android verify](https://raw.githubusercontent.com/bhavesh2706/smart-otp/main/docs/demo/android-otp-demo-2.gif) |

### iOS

| Kitchen-sink | Verify success |
|:---:|:---:|
| ![iOS overview](https://raw.githubusercontent.com/bhavesh2706/smart-otp/main/docs/demo/ios-otp-demo-1.gif) | ![iOS verify](https://raw.githubusercontent.com/bhavesh2706/smart-otp/main/docs/demo/ios-otp-demo-2.gif) |

## Install

### Expo

```sh
npx expo install react-native-smart-otp
# optional — clipboard autofill
npx expo install @react-native-clipboard/clipboard
```

Use a **development build** for Android SMS Retriever / User Consent:

```sh
npx expo run:android
npx expo run:ios
```

Optional config plugin (forward-compat; no permissions required):

```json
{
  "expo": {
    "plugins": ["react-native-smart-otp"]
  }
}
```

| Surface | What works |
| --- | --- |
| **Expo Go / web** | Cell UI, themes, timer, iOS keyboard `oneTimeCode`. SMS + clipboard are inert. |
| **Dev build** | Full set, including Android SMS TurboModule. |

### React Native CLI (bare)

```sh
npm install react-native-smart-otp
# optional
npm install @react-native-clipboard/clipboard
```

The Android SMS TurboModule **autolinks**. Rebuild the native app after install. **No iOS native code** — Apple does not allow reading SMS; iOS OTP autofill uses the keyboard `oneTimeCode` content type only.

**Tested with:** React **19.3** · React Native **0.89** · Expo SDK **59** (example kitchen-sink, Android emulator + iOS simulator). New Architecture (Fabric / TurboModules) is the primary target.

## Quick start

```tsx
import { SmartOTPInput } from 'react-native-smart-otp';

function VerifyScreen() {
  return (
    <SmartOTPInput length={6} autoFocus onComplete={(code) => verify(code)} />
  );
}
```

### Controlled

```tsx
const [code, setCode] = useState('');

<SmartOTPInput length={4} value={code} onChange={setCode} mask />;
```

### Imperative ref

```tsx
const ref = useRef<SmartOTPInputRef>(null);

ref.current?.focus();
ref.current?.clear();
ref.current?.setValue('123456');
```

## Recipes

### Async verify

```tsx
<SmartOTPInput
  length={6}
  onVerify={async (code) => (await api.verifyOtp(code)).ok}
  onError={(e) => console.warn(e)}
/>
```

### Unified autofill (SMS + clipboard)

```tsx
import { SmartOTPInput, useOtpAutofill } from 'react-native-smart-otp';

const [code, setCode] = useState('');
useOtpAutofill({ length: 6, onCode: setCode });

<SmartOTPInput length={6} value={code} onChange={setCode} autoFocus />;
```

### Theme + dark mode

```tsx
import { SmartOTPInput, getFilledTheme } from 'react-native-smart-otp';

// Static
<SmartOTPInput length={6} theme={getFilledTheme('dark')} />

// Follows OS scheme
<SmartOTPInput
  length={6}
  theme={{ light: getFilledTheme('light'), dark: getFilledTheme('dark') }}
/>
```

App-wide theme / labels:

```tsx
import { SmartOTPProvider, getMinimalTheme } from 'react-native-smart-otp';

<SmartOTPProvider theme={getMinimalTheme('light')}>
  <App />
</SmartOTPProvider>
```

Built-ins: `getOutlinedTheme` (default) · `getFilledTheme` · `getMinimalTheme`. Override tokens with `createTheme(base, overrides)`.

## Props (`SmartOTPInput`)

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `length` | `number` | — | **Required.** Cell count. |
| `value` / `defaultValue` | `string` | — / `''` | Controlled / uncontrolled. |
| `onChange` / `onComplete` | `(code) => void` | — | Every change / last cell filled. |
| `autoFocus` | `boolean` | `false` | Focus on mount. |
| `mask` / `maskSymbol` | `boolean` / `string` | `false` / `'●'` | Visual masking. |
| `type` | `'numeric' \| 'alphanumeric'` | `'numeric'` | Accepted charset. |
| `disabled` / `editableCells` | `boolean` | `false` / `true` | Disable / tap any cell to edit. Middle deletes leave a hole — use `stripHoles(value)` for the compact code. |
| `error` / `success` / `animated` | `boolean` | `false` / `false` / `true` | State + shake/pop (reduce-motion aware). |
| `onVerify` / `onError` | `(code) => Promise<boolean>` / `(e) => void` | — | Built-in loading → success/error. |
| `loading` / `renderLoading` | `boolean` / `() => ReactElement` | `false` / — | Force loading / custom spinner. |
| `autoCompleteType` | `'sms-otp' \| 'off'` | `'sms-otp'` | Keyboard one-time-code strategy. |
| `theme` | `SmartOTPTheme` \| resolver \| `{ light, dark }` | built-in | See theming above. |
| `placeholder` / `placeholderTextColor` | `string` | — / theme | Empty-cell glyph. |
| `containerStyle` / `cell*Style` / `textStyle` | styles | — | Per-state overrides. |
| `renderCell` | `(info) => ReactElement` | — | Replace cell UI. |
| `onFocus` / `onBlur` | `() => void` | — | Focus callbacks. |
| `blurOnKeyboardHide` | `boolean` | `true` | Blur when IME hides. |
| `labels` | `SmartOTPLabelsInput` | — | i18n a11y strings. |
| `accessibilityLabel` / `Hint` / `testID` | `string` | generated / — / — | A11y + tests. |
| `keyboardType` / `allowFontScaling` | options / `boolean` | derived / `true` | Keyboard + Dynamic Type. |

### Ref (`SmartOTPInputRef`)

`focus()` · `blur()` · `clear()` · `setValue(code)`

## Hooks

| Hook | Role |
|------|------|
| `useOtpAutofill` | SMS + clipboard → one `onCode` callback (recommended). |
| `useSmsRetriever` / `useSmsHash` | Android SMS Retriever or User Consent; app hash for SMS format. |
| `useClipboardPaste` | Clipboard detect (needs optional clipboard peer). |
| `useCountdown` | Resend / retry timer. |
| `useOtpCapabilities` | Runtime support flags (`androidSmsRetriever`, `clipboard`, …). |

```tsx
const { timeLeft, isRunning, start } = useCountdown({
  duration: 30,
  autoStart: true,
});
```

### Android SMS format (Retriever)

Body ≤140 bytes, contain the code, end with the 11-char hash on its own line:

```
Your verification code is 123456

FA+9qCX9VSu
```

No SMS permission required. On iOS / Expo Go / before a native rebuild, hooks report `isSupported: false` and stay inert.

## Platform support

| Capability | iOS | Android | Expo Go | Web |
| --- | :---: | :---: | :---: | :---: |
| Cell UI, themes, a11y, masking | ✅ | ✅ | ✅ | ✅ |
| Keyboard one-time-code | ✅ | ✅ | ✅ | — |
| SMS Retriever / User Consent | — | ✅ (dev build) | ⬜ | — |
| Clipboard detection¹ | ✅ | ✅ | ⬜ | — |
| `useCountdown` | ✅ | ✅ | ✅ | ✅ |

¹ Optional `@react-native-clipboard/clipboard`. ⬜ = inert, never throws.

## Forms

Controlled `value` / `onChange` — drop into React Hook Form / Formik with no adapter:

```tsx
<Controller
  control={control}
  name="otp"
  rules={{ required: true, minLength: 6 }}
  render={({ field: { value, onChange } }) => (
    <SmartOTPInput length={6} value={value} onChange={onChange} />
  )}
/>
```

## Keyboard avoidance

On iOS, enable keyboard insets on your scroll view:

```tsx
<ScrollView
  automaticallyAdjustKeyboardInsets
  keyboardShouldPersistTaps="handled"
>
  <SmartOTPInput length={6} onComplete={verify} />
</ScrollView>
```

## Accessibility

Visible cells are decorative; the hidden `TextInput` is the single accessible field with a live `accessibilityValue` (`"N of M entered"`). Override strings via `labels` or `SmartOTPProvider`.

## Other exports

`OTPCell` · `sanitizeOTP` / `toCells` / `extractOTP` / `stripHoles` · theme helpers (`createTheme`, `resolveTheme`, `themeDefaults`) · design tokens (`palette`, `spacing`, `radius`, `typography`) · `SmartOtp` / `getOtpCapabilities` · label helpers (`DEFAULT_LABELS`, `resolveLabels`)

## Example app

Kitchen-sink with **10 sections** (verify, ref API, mask, alphanumeric, themes, toggles, timer, custom cells, autofill) — see [`example/README.md`](example/README.md):

```sh
cd example && npm install
npm run android        # Expo: boots emulator if needed, adb reverse, install
npm run android:cli    # Gradle assembleDebug + adb install -r (same APK)
npm run ios            # iPhone 17 Pro simulator (default)
npm run start          # Metro for the installed dev client
```

Use a **dev client** (`expo run:*`), not Expo Go, for Android SMS. On RN 0.89 / AGP 9 the example keeps `android.builtInKotlin=false` and `android.newDsl=false` so Expo SDK 59 modules still build.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Conventional Commits; CI runs typecheck, lint, format, tests, build, and size-limit.

## License

MIT · [Bhavesh Barot](https://github.com/bhavesh2706) · [npm](https://www.npmjs.com/package/react-native-smart-otp)
