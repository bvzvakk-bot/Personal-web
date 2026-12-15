# SK AI Agent

Android 14+ native starter app using Kotlin and Jetpack Compose.

## Current build
- Modern white-and-blue Compose interface
- Chat UI shell (AI backend is not configured yet)
- Voice input using Android SpeechRecognizer
- Text-to-speech replies
- Notification-listener foundation for user-approved notification assistance
- GitHub Actions workflow to build a debug APK

## Build
Push to GitHub; the workflow at `.github/workflows/android.yml` builds a debug APK and uploads it as an Actions artifact.

## Important
This starter does not silently send WhatsApp messages. Notification access is optional and must be enabled by the user in Android Settings. Actual AI responses require a backend/API integration and credentials; do not commit API keys to this repository.
