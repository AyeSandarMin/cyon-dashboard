import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyClRZ3Cm-GpdvFzmkGAQ6xMyctRqI-GFsM",
  authDomain: "cyon-dashboard-portfolio.firebaseapp.com",
  projectId: "cyon-dashboard-portfolio",
  storageBucket: "cyon-dashboard-portfolio.firebasestorage.app",
  messagingSenderId: "280522781449",
  appId: "1:280522781449:web:4d793fce69b6b80edad9d8"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export default app;