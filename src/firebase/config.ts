/**
 * Configuración web de Firebase. No es un secreto: identifica el proyecto ante los servicios de Google y
 * viaja de todas formas a cada navegador. Lo que protege los datos son las reglas (firestore.rules) y los
 * proveedores de acceso habilitados (anónimo y Google). Ver docs/adr/0005.
 *
 * Con VITE_USE_EMULATORS=1 se usa el proyecto de demostración "demo-nuque", que solo existe en los emuladores.
 */
export const useEmulators = import.meta.env.VITE_USE_EMULATORS === '1'

// Se lee de variables de entorno en el build (.env.production, fuera del repositorio; ver .env.example).
// La clave web de Firebase no es secreta (viaja a cada navegador), pero no se versiona y está restringida
// en Google Cloud a los dominios de la app y a las APIs que usa (ver docs/adr/0005).
const env = import.meta.env
const production = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? 'sandbox-a806a.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? 'sandbox-a806a',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
}

const emulator = { apiKey: 'demo-key', authDomain: 'demo-nuque.firebaseapp.com', projectId: 'demo-nuque', appId: 'demo-app' }

export const firebaseConfig = useEmulators ? emulator : production
