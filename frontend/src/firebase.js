import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCVOsFhjSr9XwyaUATS5pNNpEfOkrwk2LA",
    authDomain: "dressshop-944b3.firebaseapp.com",
    projectId: "dressshop-944b3",
    storageBucket: "dressshop-944b3.firebasestorage.app",
    messagingSenderId: "721917291938",
    appId: "1:721917291938:web:629b9aedf1bb77467756fb",
    measurementId: "G-BQ770LE92T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export { db, analytics, storage };
export default app;
