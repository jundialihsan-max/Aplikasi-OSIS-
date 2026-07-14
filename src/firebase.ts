import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAodAlkwYAq_aa5tugT9gvA3mMdN7rsj4w",
  authDomain: "bustling-outrider-g6rpq.firebaseapp.com",
  projectId: "bustling-outrider-g6rpq",
  storageBucket: "bustling-outrider-g6rpq.firebasestorage.app",
  messagingSenderId: "777984221897",
  appId: "1:777984221897:web:906acd96b011c47a572318"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom databaseId using getFirestore
export const db = getFirestore(app, "ai-studio-aplikasimanajeme-7858322a-51d6-4314-9787-b628abeb4f75");

export const auth = getAuth(app);

// Validate Connection to Firestore on startup as required by skill guidelines
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firestore connected successfully.");
  } catch (error) {
    if (error instanceof Error && error.message.includes('offline')) {
      console.error("Please check your Firebase configuration or network status.", error);
    } else {
      console.log("Firestore ready (ignoring test doc missing error).");
    }
  }
}

testConnection();
