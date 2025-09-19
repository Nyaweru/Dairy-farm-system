// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {  GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAM1TVrHcWXpIwpQvtAp2qIS-8q0RknMX8",
  authDomain: "dairy-farm-ffe74.firebaseapp.com",
  projectId: "dairy-farm-ffe74",
  storageBucket: "dairy-farm-ffe74.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"   // ✅ always show account chooser
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;