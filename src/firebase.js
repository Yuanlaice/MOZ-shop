import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyB0pb6ekZyHS84KW207dGjrI7WvwnYP68E",
    authDomain: "mozshop-de44b.firebaseapp.com",
    projectId: "mozshop-de44b",
    storageBucket: "mozshop-de44b.firebasestorage.app",
    messagingSenderId: "220406126693",
    appId: "1:220406126693:web:f0b31f79ee0adb9b874e8c",
    measurementId: "G-JCP8Q64K4V"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };