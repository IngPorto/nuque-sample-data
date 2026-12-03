/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" para usar los emuladores locales de Auth y Firestore (npm run emulators). */
  readonly VITE_USE_EMULATORS?: string
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
}
interface ImportMeta { readonly env: ImportMetaEnv }
