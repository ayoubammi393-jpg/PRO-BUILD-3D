# PRO BUILD 3D

A Global Professional Construction Management App

- Support for all world languages
- Right-to-left and left-to-right interfaces
- Offline and Online
- BA13 and Construction Calculators
- 3D Roof and Decoration Design
- Projects, Clients and Workers Management
- Building Materials and Local Prices
- Quotes and PDF Invoices
- Android Application
- Premium Black and Gold 3D Design


## Android APK build

The GitHub Actions workflow `.github/workflows/android.yml` builds a debug APK and uploads it as an Actions artifact. Open the workflow run and download `PRO-BUILD-3D-debug-APK`.

## Firebase AI assistant setup

The AI assistant uses a Firebase HTTPS function. Its Gemini key is stored server-side as a Secret Manager secret and is never embedded in the Android app.

1. Install Firebase CLI and sign in with an account that has access to project `pro-build-3d-bca21`.
2. From the repository root, run `firebase functions:secrets:set GEMINI_API_KEY` and enter a Google AI Studio Gemini API key.
3. Deploy the function with `firebase deploy --only functions:askConstructionAssistant`.
4. The app calls `https://us-central1-pro-build-3d-bca21.cloudfunctions.net/askConstructionAssistant` after the user signs in.

Cloud Functions deployment may require the Firebase project to be on the Blaze billing plan. Never commit API keys or service-account credentials.
