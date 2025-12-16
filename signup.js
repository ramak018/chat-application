
import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

//  CLOUDINARY SETTINGS 
const CLOUD_NAME = "dvc3o481u";         
const UPLOAD_PRESET = "digital_chat";   


// Upload to Cloudinary using auto/upload (supports ALL file types)
async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;

  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(url, { method: "POST", body: data });
  if (!res.ok) throw new Error("Cloudinary upload failed");

  const json = await res.json();
  return json.secure_url;   // return image URL
}

// ---------------- DOM ELEMENTS ----------------
const nameInput = document.getElementById("signupName");
const emailInput = document.getElementById("signupEmail");
const passwordInput = document.getElementById("signupPassword");
const photoInput = document.getElementById("signupPhoto");

const signupBtn = document.getElementById("signupBtn");
const errorText = document.getElementById("signupError");
const successText = document.getElementById("signupSuccess");

//SIGNUP BUTTON 
signupBtn.addEventListener("click", async () => {
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  const file = photoInput.files[0];

  errorText.textContent = "";
  successText.style.display = "none";

  if (!name || !email || !password) {
    errorText.textContent = "Please fill all fields.";
    return;
  }

  try {
    signupBtn.disabled = true;
    signupBtn.textContent = "Creating...";

    // 1) Create Firebase user
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const user = cred.user;

    // 2) Upload profile photo (only if selected)
    let photoURL = "";
    if (file) {
      photoURL = await uploadToCloudinary(file);
    }

    // 3) Update user profile in Firebase Auth
    await updateProfile(user, {
      displayName: name,
      photoURL: photoURL || null
    });

    // 4) Save user data in Firestore
    await setDoc(doc(db, "users", user.uid), {
      name,
      email,
      photoURL,
      createdAt: serverTimestamp()
    });

    // 5) Success message + redirect
    successText.style.display = "inline-block";
    successText.textContent = "Account created successfully! Redirecting...";

    setTimeout(() => {
      window.location.href = "./login.html";
    }, 1200);

  } catch (err) {
    errorText.textContent = err.message;
    signupBtn.disabled = false;
    signupBtn.textContent = "Sign Up";
  }
});
