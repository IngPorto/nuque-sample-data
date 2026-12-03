/**
 * Configuración web de Firebase. No es un secreto: identifica el proyecto ante los servicios de Google y
 * viaja de todas formas a cada navegador. Lo que protege los datos son las reglas (firestore.rules) y los
 * proveedores de acceso habilitados (anónimo y Google). Ver docs/adr/0005.
 *
 * Con VITE_USE_EMULATORS=1 se usa el proyecto de demostración "demo-nuque", que solo existe en los emuladores.
 */
export const useEmulators = import.meta.env.VITE_USE_EMULATORS === '1'

const production = {
  apiKey: 'AIzaSyCQuHQxGrWs6Ez2t6oYpI7VouwJbu0Ng-g',
  authDomain: 'sandbox-a806a.firebaseapp.com',
  projectId: 'sandbox-a806a',
  appId: '1:959674466631:web:bfafe5ca1c2d2cb13d8c62',
  messagingSenderId: '959674466631',
}

const emulator = { apiKey: 'demo-key', authDomain: 'demo-nuque.firebaseapp.com', projectId: 'demo-nuque', appId: 'demo-app' }

export const firebaseConfig = useEmulators ? emulator : production
