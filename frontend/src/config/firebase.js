/**
 * Firebase — only initialised when VITE_FIREBASE_API_KEY is a real value.
 * When the key is missing or still set to the placeholder string,
 * `auth` and `googleProvider` are null and the app falls back to
 * mock / pure-JWT auth (no Firebase SDK calls are made at all).
 */
import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
const FIREBASE_READY =
  apiKey &&
  apiKey !== 'your_firebase_api_key' &&
  apiKey.trim() !== ''

let _auth = null
let _googleProvider = null

if (FIREBASE_READY) {
  try {
    const firebaseConfig = {
      apiKey,
      authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId:             import.meta.env.VITE_FIREBASE_APP_ID,
    }

    const app = getApps().length === 0
      ? initializeApp(firebaseConfig)
      : getApp()

    _auth           = getAuth(app)
    _googleProvider = new GoogleAuthProvider()
  } catch (err) {
    console.warn('[CareerLaunch] Firebase init failed — running without Firebase:', err.message)
  }
} else {
  console.info('[CareerLaunch] Firebase not configured — mock auth enabled.')
}

export const auth           = _auth
export const googleProvider = _googleProvider
export const firebaseReady  = FIREBASE_READY
export default _auth
