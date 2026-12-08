import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBXjL-dPqfWOrmeMUQgaUWhpNlHUyLeuoA",
  authDomain: "studdy-buddy-otp.firebaseapp.com",
  projectId: "studdy-buddy-otp",
  storageBucket: "studdy-buddy-otp.firebasestorage.app",
  messagingSenderId: "41792496183",
  appId: "1:41792496183:web:06adf10c6fdb0844b315b2",
  measurementId: "G-P2NKJ1CJKJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export default app;
