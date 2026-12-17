import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAbddbtoQ28zhfe9Qd8vzzS7WMC3TbtvYA",
  authDomain: "nachita-estetica-bienestar.firebaseapp.com",
  projectId: "nachita-estetica-bienestar",
  storageBucket: "nachita-estetica-bienestar.firebasestorage.app",
  messagingSenderId: "1077185596554",
  appId: "1:1077185596554:web:fc1e8f368ae9e708cff173"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

const UID_NACHITA = "GM13yB4nmYSZHDvkuQPRWkH57b93";

export { app, auth, db, UID_NACHITA };
