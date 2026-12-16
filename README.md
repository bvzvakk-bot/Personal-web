# SK AI Agent

Native Android assistant built with Kotlin and Jetpack Compose (Android 8+ minimum; optimized for Android 14+).

## Implemented
- Jetpack Compose chat interface
- Gemini API chat integration with encrypted Android Keystore storage
- Primary/fallback model request handling
- Voice input entry point and text-to-speech responses
- Notification-listener service declaration; the device owner must explicitly grant notification access
- GitHub Actions workflow that builds and uploads a debug APK

## In progress
- Notification inbox and user-approved suggested replies
- Business automation workflows and lead tracking
- Provider integrations for WhatsApp Business, Facebook/Meta, Messenger, and Gmail
- Optional provider/model selection and secure backend relay
- Background scheduling, audit history, and automation controls

## Important limitations
- Installing the app does not grant notification access; the user must enable it in Android Settings.
- This build does not silently read or send messages. Messaging automation requires supported official provider APIs, user authorization, and explicit configuration.
- Never commit API keys or access tokens. The current Gemini key is stored locally using Android Keystore encryption; a production multi-user release should use a private backend.
- Third-party platforms may restrict automated messaging and require business verification, templates, or webhooks.

## Build
Push to main or run the Android APK workflow manually in GitHub Actions. The workflow uploads app-debug.apk as an Actions artifact.
