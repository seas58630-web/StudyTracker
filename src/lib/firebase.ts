import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';

// Configuration loaded from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyCBPtB8QieMsJzcuRmXcsQy5WLs6gn7IqI",
  authDomain: "gen-lang-client-0177952550.firebaseapp.com",
  projectId: "gen-lang-client-0177952550",
  storageBucket: "gen-lang-client-0177952550.firebasestorage.app",
  messagingSenderId: "825599090892",
  appId: "1:825599090892:web:384c89fbdb0c4af230a269"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
};

export type { FirebaseUser };

