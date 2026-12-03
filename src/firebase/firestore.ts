import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore'
import { app } from './app'
import { useEmulators } from './config'

// ignoreUndefinedProperties: los campos opcionales ausentes no rompen las escrituras.
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true })

if (useEmulators) connectFirestoreEmulator(db, '127.0.0.1', 8080)
