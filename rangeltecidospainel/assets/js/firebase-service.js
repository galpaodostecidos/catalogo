import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js';
import { getFirestore, collection, doc, getDoc, getDocs, getDocsFromServer, setDoc, deleteDoc, onSnapshot, query, where, limit, writeBatch, deleteField, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js';
import { firebaseConfig } from '../../../assets/js/firebase-config.js';
export const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId && !firebaseConfig.apiKey.includes('COLE_') && !firebaseConfig.projectId.includes('SEU_PROJETO'));
const app = configured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
export { onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, collection, doc, getDoc, getDocs, getDocsFromServer, setDoc, deleteDoc, onSnapshot, query, where, limit, writeBatch, deleteField, serverTimestamp };
