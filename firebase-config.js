// firebase-config.js
 
// This file initializes your Firebase app and exports "auth" and "db"
// so other files can use Firebase Authentication and Firestore.
 
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
 
// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDcRS_CBQb5pfpexMO6rGdI5ypo3kQMTF0",
  authDomain: "chat-959d0.firebaseapp.com",
  projectId: "chat-959d0",
  storageBucket: "chat-959d0.firebasestorage.app",
  messagingSenderId: "1082895349638",
  appId: "1:1082895349638:web:030571f074170faf041e07",
  measurementId: "G-6RQZ53QK3C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Authentication and Firestore
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
