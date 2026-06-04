import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCh4TtR7zZmBlRYOZwxfg8YXU3jJAK_J2k",
  authDomain: "dailysync123.firebaseapp.com",
  projectId: "dailysync123",
  storageBucket: "dailysync123.firebasestorage.app",
  messagingSenderId: "50923483919",
  appId: "1:50923483919:web:09dd36af12b581f74b047a",
  measurementId: "G-1YQZ3XVXKF"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);