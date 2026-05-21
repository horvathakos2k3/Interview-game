import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCAtpFKAOYaMTsypV_CKl3FHhJ4AIQVwEw",
  authDomain: "interview-game-b13ff.firebaseapp.com",
  projectId: "interview-game-b13ff",
  storageBucket: "interview-game-b13ff.appspot.com", 
  messagingSenderId: "860991891918",
  appId: "1:860991891918:web:695315b869a2f42191a39f",
  measurementId: "G-93L36VCH50",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);