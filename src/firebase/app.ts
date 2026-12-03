import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { firebaseConfig, useEmulators } from './config'

// Auth se carga con la app; Firestore vive en ./firestore.ts y se carga solo en las vistas que guardan datos.
export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

if (useEmulators) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
