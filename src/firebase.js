import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Same Firebase project as the mobile app, so both stay in sync.
const firebaseConfig = {
  apiKey: "AIzaSyAvfGoNR6LUx8SHDRlT4lq667tnMwthaug",
  authDomain: "waterpurifier-b7c04.firebaseapp.com",
  projectId: "waterpurifier-b7c04",
  storageBucket: "waterpurifier-b7c04.firebasestorage.app",
  messagingSenderId: "832750405019",
  appId: "1:832750405019:web:32c820d3d81a1d73224d3e",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
