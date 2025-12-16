
import { auth, db } from "./firebase-config.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
  collection,
  doc,
  getDocs,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// -- CLOUDINARY SETTINGS --
const CLOUD_NAME = "dvc3o481u";
const UPLOAD_PRESET = "digital_chat";

// Upload ANY file type (image/pdf/doc/etc.)
async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`;

  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(url, { method: "POST", body: data });
  if (!res.ok) throw new Error("Upload failed");

  const json = await res.json();
  return {
    url: json.secure_url,
    originalFilename: json.original_filename,
    resourceType: json.resource_type
  };
}

// -- DOM ELEMENTS --
const contactsListEl = document.getElementById("contactsList");
const messagesEl = document.getElementById("messages");

const chatNameEl = document.getElementById("chatName");
const chatAvatarEl = document.getElementById("chatAvatar");
const chatStatusEl = document.getElementById("chatStatus");
const navUserEmailEl = document.getElementById("navUserEmail");

const logoutBtn = document.getElementById("logoutBtn");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const fileInput = document.getElementById("fileInput");

// -- STATE --
let currentUser = null;
let activeUserId = null;
let unsubscribeMessages = null;

// Chat ID helper
function getChatId(uid1, uid2) {
  return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
}

// - AUTH STATE LISTENER -
onAuthStateChanged(auth, async (user) => {
  if (!user) return (window.location.href = "./login.html");

  currentUser = user;
  navUserEmailEl.textContent = user.email; // show email in navbar

  loadContacts();
});

// -- LOGOUT --
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "./login.html";
});

// -- LOAD ALL USERS AS CONTACTS --
async function loadContacts() {
  contactsListEl.innerHTML = "Loading...";

  const snap = await getDocs(collection(db, "users"));
  contactsListEl.innerHTML = "";

  snap.forEach((docSnap) => {
    if (docSnap.id === currentUser.uid) return;

    const user = { id: docSnap.id, ...docSnap.data() };

    const item = document.createElement("div");
    item.className = "contact-item";
    item.dataset.id = user.id;

    const photo = user.photoURL
      ? `<img src="${user.photoURL}" class="contact-avatar" style="border-radius:50%;width:36px;height:36px;">`
      : `<div class="contact-avatar"><span>${(user.name || "?")[0]}</span></div>`;

    item.innerHTML = `
      ${photo}
      <div class="contact-info">
        <div class="contact-name">${user.name}</div>
        <div class="contact-status">${user.email}</div>
      </div>
    `;

    item.onclick = () => openChat(user);

    contactsListEl.appendChild(item);
  });
}

// --OPEN CHAT WITH USER --
function openChat(user) {
  activeUserId = user.id;

  chatNameEl.textContent = user.name;
  chatStatusEl.textContent = user.email;

  // Profile image in chat header
  if (user.photoURL) {
    chatAvatarEl.innerHTML = `<img src="${user.photoURL}" style="width:40px;height:40px;border-radius:50%;">`;
  } else {
    chatAvatarEl.textContent = user.name[0].toUpperCase();
  }

  if (unsubscribeMessages) unsubscribeMessages();
  loadMessages();
}

// LOAD MESSAGES LIVE 
function loadMessages() {
  const chatId = getChatId(currentUser.uid, activeUserId);

  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "asc")
  );

  unsubscribeMessages = onSnapshot(q, (snap) => {
    messagesEl.innerHTML = "";

    snap.forEach((docSnap) => {
      const m = docSnap.data();

      const div = document.createElement("div");
      div.className = "message";

      if (m.senderId === currentUser.uid) div.classList.add("me");

      let html = "";

      if (m.text) html += `<div>${m.text}</div>`;

      if (m.mediaUrl) {
        if (m.mediaType === "image") {
          html += `<img src="${m.mediaUrl}" style="max-width:250px;margin-top:6px;border-radius:6px;">`;
        } else {
          html += `<a href="${m.mediaUrl}" target="_blank" style="color:#fff;text-decoration:underline;">
            ${m.mediaName}
          </a>`;
        }
      }

      div.innerHTML = html;
      messagesEl.appendChild(div);
    });

    messagesEl.scrollTop = messagesEl.scrollHeight;
  });
}

// -- SEND MESSAGE --
messageForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!activeUserId) return alert("Select a person first.");

  const text = messageInput.value.trim();
  const file = fileInput.files[0];

  if (!text && !file) return;

  const chatId = getChatId(currentUser.uid, activeUserId);

  let mediaUrl = "";
  let mediaType = "";
  let mediaName = "";

  // Upload file if selected
  if (file) {
    const uploaded = await uploadToCloudinary(file);
    mediaUrl = uploaded.url;
    mediaType = uploaded.resourceType === "image" ? "image" : "file";
    mediaName = uploaded.originalFilename;
  }

  // Save message in Firestore
  await addDoc(collection(db, "chats", chatId, "messages"), {
    senderId: currentUser.uid,
    receiverId: activeUserId,
    senderName: currentUser.displayName,
    text,
    mediaUrl,
    mediaType,
    mediaName,
    createdAt: serverTimestamp()
  });

  messageInput.value = "";
  fileInput.value = "";
});
