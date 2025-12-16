 
// Handles login, shows success message
import { auth } from "./firebase-config.js";

import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// DOM elements
const emailInput = document.getElementById("loginEmail");
const passwordInput = document.getElementById("loginPassword");
const reset=document.getElementById("reset");
const loginBtn = document.getElementById("loginBtn");
const errorText = document.getElementById("loginError");
const successText = document.getElementById("loginSuccess");

// If already logged in, go to chat
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "./chat.html";
  }
});

// Handle login
loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  errorText.textContent = "";
  successText.style.display = "none";

  if (!email || !password) {
    errorText.textContent = "Please enter email and password.";
    return;
  }

  try {
    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    await signInWithEmailAndPassword(auth, email, password);

    successText.style.display = "inline-block";
    successText.textContent = "Login successful! Redirecting...";

    setTimeout(() => {
      window.location.href = "./chat.html";
    }, 800);

  } catch (error) {
    errorText.textContent = error.message;
    loginBtn.disabled = false;
    loginBtn.textContent = "Login";
  }
});

reset.addEventListener("click",(e)=>{
  const emailInputs = document.getElementById("loginEmail").value.trim();
  e.preventDefault();
  sendPasswordResetEmail(auth,emailInputs )
    .then(()=>{
      alert("email sent")
    })
    .catch((error)=>{
      alert(error.code)
    })
})


