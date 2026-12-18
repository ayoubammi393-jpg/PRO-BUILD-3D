# PRO BUILD 3D — Firebase setup

The Android app uses Firebase project `pro-build-3d-bca21`. Keep the existing project and user-data collections; do not delete the Firestore database when updating the app.

## 1. Authentication

In Firebase Console → Authentication → Sign-in method, enable **Email/Password**. The app provides account creation, sign-in and password-reset email.

## 2. Firestore

Create/keep the Firestore database, then deploy the included security rules:

```bash
npm install -g firebase-tools
firebase login
firebase use pro-build-3d-bca21
firebase deploy --only firestore:rules
```

The rules restrict each user's app data to their own authenticated UID under `users/{uid}/appData/main`.

## 3. Construction AI assistant

The callable HTTPS endpoint requires a Gemini API key stored as a Firebase Secret. Never put this key in `src/main.js`, the APK, GitHub source, or a chat message.

```bash
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions:askConstructionAssistant
```

Paste the key only into the secure terminal prompt opened by Firebase CLI. The AI screen will report that the service is not configured until the secret and function are deployed.

## 4. Build the Android APK

The GitHub Actions workflow `.github/workflows/android.yml` builds a debug APK on pushes to `main` and `rebuild/**`. The artifact is named `PRO-BUILD-3D-debug-APK`.

For a local web build:

```bash
npm install
npm run build
npx cap sync android
```

## Notes

- Android application ID: `com.probuild3d.app`.
- Core calculators and locally stored projects/designs can work offline. Cloud synchronization and the AI assistant require internet.
- Calculation outputs are estimates. Structural reinforcement, electrical and other safety-critical decisions must be checked against approved drawings and local regulations by qualified professionals.
- Do not replace or delete existing Firebase user data as part of an app rebuild.
