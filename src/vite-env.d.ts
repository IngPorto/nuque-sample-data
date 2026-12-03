/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" para usar los emuladores locales de Auth y Firestore (npm run emulators). */
  readonly VITE_USE_EMULATORS?: string
}
interface ImportMeta { readonly env: ImportMetaEnv }
