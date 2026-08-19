// ==========================
// SOCKET
// ==========================

const socket = io();

// ==========================
// ELEMENTS
// ==========================

const setupScreen =
document.getElementById("setupScreen");

const chatScreen =
document.getElementById("chatScreen");

const usernameInput =
document.getElementById("username");

const startBtn =
document.getElementById("startBtn");

const avatar =
document.getElementById("avatar");

const myProfile =
document.getElementById("myProfile");

const colors =
document.querySelectorAll(".color");

const messageInput =
document.getElementById("messageInput");

const sendBtn =
document.getElementById("sendBtn");

const chatArea =
document.getElementById("chatArea");

const onlineCount =
document.getElementById("onlineCount");

const typingBox =
document.getElementById("typingBox");

const menuBtn =
document.getElementById("menuBtn");

const menuOverlay =
document.getElementById("menuOverlay");

const closeMenu =
document.getElementById("closeMenu");

const themeBtn =
document.getElementById("themeBtn");

const replyBox =
document.getElementById("replyBox");

const closeReply =
document.getElementById("closeReply");

const imageBtn =
document.querySelector(".image-btn");

const imageInput =
document.getElementById("imageInput");

const editOverlay =
document.getElementById("editOverlay");

const editInput =
document.getElementById("editInput");

const emojiBtn =
document.querySelector(".emoji-btn");

const emojiPanel =
document.getElementById("emojiPanel");

const onlineListEl =
document.getElementById("onlineList");

const reactionPopup =
document.getElementById("reactionPopup");

const messageMenu = document.createElement("div");
messageMenu.className = "message-menu hidden";
document.body.appendChild(messageMenu);

// AVATAR / PROFILE PHOTO ELEMENTS

const avatarInput =
document.getElementById("avatarInput");

const avatarCamBadge =
document.getElementById("avatarCamBadge");

const setupError =
document.getElementById("setupError");

const menuAvatarInput =
document.getElementById("menuAvatarInput");

const menuProfileError =
document.getElementById("menuProfileError");

// DESKTOP SIDEBAR ELEMENTS

const desktopSidebar =
document.getElementById("desktopSidebar");

const desktopSettingsBtn =
document.getElementById("desktopSettingsBtn");

const sidebarMyAvatar =
document.getElementById("sidebarMyAvatar");

const sidebarMyName =
document.getElementById("sidebarMyName");

const sidebarOnlineCount =
document.getElementById("sidebarOnlineCount");

const onlineListDesktopEl =
document.getElementById("onlineListDesktop");

// CALL ELEMENTS

const incomingCallModal =
document.getElementById("incomingCallModal");

const incomingCallerName =
document.getElementById("incomingCallerName");

const acceptCallBtn =
document.getElementById("acceptCallBtn");

const rejectCallBtn =
document.getElementById("rejectCallBtn");

const activeCallBar =
document.getElementById("activeCallBar");

const activeCallName =
document.getElementById("activeCallName");

const activeCallStatus =
document.getElementById("activeCallStatus");

const muteCallBtn =
document.getElementById("muteCallBtn");

const endCallBtn =
document.getElementById("endCallBtn");

const notifySound =
document.getElementById("notifySound");

// ==========================
// USER DATA
// ==========================

let username = "";
let userColor = "#4a6cf7";

// base64 profile photo, or null if using the letter avatar
let userAvatarData = null;

let replyTo = null;

let currentEditText = null;

let onlineUsersData = [];

// map of messageId -> DOM element (for reactions)
const messageElements = {};

// EMOJI LIST

const EMOJI_LIST = [
  "😀","😂","😍","😘","😎","🤔","😢","😭",
  "😡","👍","👎","👏","🙏","🔥","🎉","❤️",
  "💯","😴","🤝","👋","😮","😅","🥳","🤩"
];

const REACTION_EMOJIS =
["👍","❤️","😂","😮","😢","🔥"];

// ==========================
// COLOR SELECT
// ==========================

colors.forEach(color => {

  color.addEventListener("click", () => {

    colors.forEach(c => {
      c.classList.remove("active");
    });

    color.classList.add("active");

    userColor = color.dataset.color;

    if(!userAvatarData){

      avatar.style.background =
      userColor;

    }

    myProfile.style.background =
    userColor;

  });

});

// ==========================
// USERNAME INPUT
// ==========================

usernameInput.addEventListener(
"input",
() => {

  hideSetupError();

  if(userAvatarData) return;

  const value =
  usernameInput.value.trim();

  if(value.length > 0){

    avatar.innerText =
    value[0].toUpperCase();

  }else{

    avatar.innerText = "A";

  }

});

// ==========================
// PROFILE PHOTO UPLOAD (setup screen)
// ==========================

avatar.addEventListener(
"click",
() => {

  avatarInput.click();

});

avatarCamBadge.addEventListener(
"click",
() => {

  avatarInput.click();

});

avatarInput.addEventListener(
"change",
async () => {

  const file = avatarInput.files[0];

  if(!file) return;

  if(!file.type.startsWith("image/")){

    showSetupError("Please select an image file");

    return;

  }

  try{

    const resized =
    await resizeImageToDataURL(file, 200, 0.82);

    userAvatarData = resized;

    avatar.innerHTML = "";

    avatar.style.backgroundImage =
    `url(${resized})`;

    avatar.style.backgroundSize = "cover";

    avatar.style.backgroundPosition = "center";

  }catch(err){

    showSetupError("Couldn't load that photo, try another");

  }

  avatarInput.value = "";

});

// ==========================
// IMAGE RESIZE HELPER (keeps profile photos small)
// ==========================

function resizeImageToDataURL(file, maxSize, quality){

  return new Promise((resolve, reject) => {

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("read failed"));

    reader.onload = () => {

      const img = new Image();

      img.onerror = () => reject(new Error("image failed"));

      img.onload = () => {

        let w = img.width;
        let h = img.height;

        if(w > h){

          if(w > maxSize){
            h = Math.round(h * (maxSize / w));
            w = maxSize;
          }

        }else{

          if(h > maxSize){
            w = Math.round(w * (maxSize / h));
            h = maxSize;
          }

        }

        const canvas =
        document.createElement("canvas");

        canvas.width = w;
        canvas.height = h;

        const ctx = canvas.getContext("2d");

        ctx.drawImage(img, 0, 0, w, h);

        resolve(

          canvas.toDataURL("image/jpeg", quality)

        );

      };

      img.src = reader.result;

    };

    reader.readAsDataURL(file);

  });

}

// ==========================
// SETUP ERROR HELPER
// ==========================

function showSetupError(msg){

  setupError.innerText = msg;

  setupError.classList.remove("hidden");

}

function hideSetupError(){

  setupError.classList.add("hidden");

}

// ==========================
// START CHAT
// ==========================

startBtn.addEventListener(
"click",
() => {

  hideSetupError();

  username =
  usernameInput.value.trim();

  if(username === ""){

    showSetupError("Please enter your name");

    return;

  }

  attemptJoin(false);

});

// ==========================
// AUTO LOGIN
// ==========================

window.addEventListener(
"load",
() => {

  const savedName =
  localStorage.getItem("chatName");

  const savedColor =
  localStorage.getItem("chatColor");

  const savedAvatar =
  localStorage.getItem("chatAvatar");

  if(savedName){

    username = savedName;

    userColor =
    savedColor || "#4a6cf7";

    userAvatarData =
    savedAvatar || null;

    usernameInput.value = username;

    if(userAvatarData){

      avatar.innerHTML = "";

      avatar.style.backgroundImage =
      `url(${userAvatarData})`;

      avatar.style.backgroundSize = "cover";

      avatar.style.backgroundPosition = "center";

    }

    attemptJoin(true);

  }

});

// ==========================
// JOIN HANDSHAKE (server enforces one
// active session per username)
// ==========================

function attemptJoin(isAutoLogin){

  startBtn.disabled = true;

  startBtn.innerText = "Connecting...";

  socket.emit("join-user", {

    name: username,
    color: userColor,
    avatar: userAvatarData

  });

}

socket.on(
"join-accepted",
() => {

  startBtn.disabled = false;

  startBtn.innerText = "Save & Start Chat 🚀";

  // SAVE LOCAL

  localStorage.setItem("chatName", username);

  localStorage.setItem("chatColor", userColor);

  if(userAvatarData){

    localStorage.setItem("chatAvatar", userAvatarData);

  }else{

    localStorage.removeItem("chatAvatar");

  }

  // PROFILE (header)

  setMyProfileVisual();

  // SCREEN SWITCH

  setupScreen.classList.remove("active");

  chatScreen.classList.add("active");

  // mark connection
  updateConnectionStatus(true);

  // focus input
  setTimeout(() => { messageInput.focus(); }, 60);

});

socket.on(
"join-rejected",
({ reason }) => {

  startBtn.disabled = false;

  startBtn.innerText = "Save & Start Chat 🚀";

  if(reason === "taken"){

    showSetupError(

      "This name is already logged in on another device/tab. Please use a different name."

    );

  }else{

    showSetupError("Please enter a valid name");

  }

  // if this was an auto-login attempt, clear the
  // saved session so the user isn't stuck retrying

  localStorage.removeItem("chatName");

});

function setMyProfileVisual(){

  myProfile.innerHTML = "";

  if(userAvatarData){

    myProfile.style.backgroundImage =
    `url(${userAvatarData})`;

    myProfile.style.backgroundSize = "cover";

    myProfile.style.backgroundPosition = "center";

  }else{

    myProfile.style.backgroundImage = "none";

    myProfile.innerText =
    username[0].toUpperCase();

    myProfile.style.background =
    userColor;

  }

  if(sidebarMyAvatar){

    sidebarMyAvatar.innerHTML = "";

    if(userAvatarData){

      sidebarMyAvatar.style.backgroundImage =
      `url(${userAvatarData})`;

      sidebarMyAvatar.style.backgroundSize = "cover";

      sidebarMyAvatar.style.backgroundPosition = "center";

    }else{

      sidebarMyAvatar.style.backgroundImage = "none";

      sidebarMyAvatar.innerText =
      username[0].toUpperCase();

      sidebarMyAvatar.style.background =
      userColor;

    }

  }

  if(sidebarMyName){

    sidebarMyName.innerText = username;

  }

}

// ==========================
// GENERATE UNIQUE MESSAGE ID
// ==========================

function generateId(){

  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9)
  );

}

// ==========================
// SEND MESSAGE (TEXT)
// ==========================

function sendMessage(){
  const text = messageInput.value.trim();
  if(text === "") return;

  const data = {
    id: generateId(),
    type: "text",
    name: username,
    color: userColor,
    avatar: userAvatarData,
    text: text,
    time: getTime(),
    reply: replyTo
  };

  socket.emit("send-message", data);

  // save locally (persist chat on this device)
  try{
    saveMessageToLocal(data);
  }catch(err){}

  messageInput.value = "";
  replyTo = null;
  replyBox.classList.add("hidden");
  emojiPanel.classList.add("hidden");

  // update send button state
  toggleSendEnabled();
}


// helper: save to localStorage
function saveMessageToLocal(msg){
  try{
    const key = 'chatwave-local-messages';
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    arr.push(msg);
    localStorage.setItem(key, JSON.stringify(arr));
  }catch(err){ }
}

// helper: load from localStorage and render
function loadLocalMessages(){
  try{
    const key = 'chatwave-local-messages';
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    arr.forEach(m => createMessage(m));
  }catch(err){ }
}

// helper: clear local messages
function clearLocalMessages(){
  try{ localStorage.removeItem('chatwave-local-messages'); }catch(err){}
}

// enable/disable send button based on input
function toggleSendEnabled(){
  const has = messageInput.value.trim().length > 0;
  sendBtn.disabled = !has;
  if(!has) sendBtn.classList.add('disabled'); else sendBtn.classList.remove('disabled');
}

// connection status UI
function updateConnectionStatus(connected){
  const el = document.getElementById('connStatus');
  if(!el) return;
  if(connected){ el.innerText = '● Online'; el.classList.add('online'); el.classList.remove('offline'); }
  else{ el.innerText = '● Disconnected'; el.classList.remove('online'); el.classList.add('offline'); }
}

// initialize send button state
toggleSendEnabled();

// load local messages at start
loadLocalMessages();

// auto-focus message input when chat screen active
if(chatScreen.classList.contains('active')) messageInput.focus();

// ==========================
// SEND BUTTON
// ==========================

sendBtn.addEventListener(
"click",
sendMessage
);

// ==========================
// ENTER SEND
// ==========================

messageInput.addEventListener(
"keypress",
(e) => {

  if(e.key === "Enter"){

    sendMessage();

  }

});

// ==========================
// RECEIVE MESSAGE
// ==========================

socket.on(
"receive-message",
(data) => {

  createMessage(data);

  // persist locally
  try{ saveMessageToLocal(data); }catch(err){}

  // play sound + notify if not my own message
  if(data.name !== username && data.name !== "System"){
    playNotifySound();
    showDesktopNotification(data);
  }

});

// connection lifecycle handlers
socket.on('connect', () => {
  updateConnectionStatus(true);
  showToast('Connected');
});

socket.on('disconnect', () => {
  updateConnectionStatus(false);
  showToast('Disconnected');
});

// ==========================
// NOTIFY SOUND
// ==========================

function playNotifySound(){

  const soundOn =
  localStorage.getItem("chatSound") !== "off";

  if(!soundOn) return;

  try{

    notifySound.currentTime = 0;

    notifySound.play().catch(() => {});

  }catch(err){}

}

// ==========================
// DESKTOP NOTIFICATION
// ==========================

function showDesktopNotification(data){

  const notifyOn =
  localStorage.getItem("chatNotify") === "on";

  if(!notifyOn) return;

  if(
    typeof Notification === "undefined" ||
    Notification.permission !== "granted"
  ) return;

  // only notify when tab is not in focus

  if(!document.hidden) return;

  try{

    const body =
    data.type === "image"
    ? "📷 sent a photo"
    : data.text;

    const n = new Notification(
      data.name,
      {

        body: body,
        tag: "chatwave"

      }
    );

    n.onclick = () => {

      window.focus();
      n.close();

    };

  }catch(err){}

}

// ==========================
// MESSAGE REACTION UPDATE
// ==========================

socket.on(
"message-reaction-update",
({ messageId, reactions }) => {

  const msgEl = messageElements[messageId];

  if(!msgEl) return;

  renderReactions(msgEl, messageId, reactions);

});

// ==========================
// RENDER REACTIONS
// ==========================

function renderReactions(msgEl, messageId, reactions){

  const holder =
  msgEl.querySelector(".reactions");

  holder.innerHTML = "";

  const emojiKeys = Object.keys(reactions || {});

  if(emojiKeys.length === 0){

    holder.style.display = "none";

    return;

  }

  holder.style.display = "flex";

  emojiKeys.forEach(emoji => {

    const users = reactions[emoji];

    if(!users || users.length === 0) return;

    const chip =
    document.createElement("span");

    chip.classList.add("reaction-chip");

    if(users.includes(username)){

      chip.classList.add("mine");

    }

    chip.innerText =
    emoji + " " + users.length;

    chip.addEventListener("click", () => {

      socket.emit("react-message", {

        messageId,
        emoji,
        user: username

      });

    });

    holder.appendChild(chip);

  });

}

// ==========================
// CREATE MESSAGE
// ==========================

function createMessage(data){

  const message = document.createElement("div");
  message.classList.add("message");
  message.dataset.id = data.id;
  messageElements[data.id] = message;

  // mark mine
  if(data.name === username){
    message.classList.add("you");
  }

  // reply preview
  let replyHTML = "";
  if(data.reply){
    replyHTML = `
      <div class="reply-preview">
        ↩ ${escapeHTML(data.reply)}
      </div>
    `;
  }

  // body  
  let bodyHTML = "";
  if(data.type === "image" && data.image){
    bodyHTML = `
      <img class="chat-image" src="${data.image}" alt="photo">
    `;
  }else{
    bodyHTML = `
      <p class="message-text">${escapeHTML(data.text || "")}</p>
    `;
  }

  // system message
  if(data.name === "System"){
    message.classList.add("system-msg");
    message.innerHTML = `
      <div class="system-bubble">${escapeHTML(data.text)}</div>
    `;
    chatArea.appendChild(message);
    chatArea.appendChild(typingBox);
    chatArea.scrollTop = chatArea.scrollHeight;
    return;
  }

  // other / mine templates (include copy button)
  if(data.name !== username){
    const avatarHTML = data.avatar
      ? `<div class="msg-avatar" style="background-image:url(${data.avatar});background-size:cover;background-position:center;"></div>`
      : `<div class="msg-avatar" style="background:${data.color}">${data.name[0].toUpperCase()}</div>`;

    message.innerHTML = `
      ${avatarHTML}
      <div class="bubble">
        <div class="msg-header-row" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <h4>${escapeHTML(data.name)}</h4>
          <button class="message-options-btn" data-message-id="${data.id}" aria-label="More options">⋯</button>
        </div>
        ${replyHTML}
        ${bodyHTML}
        <div class="msg-bottom">
          <span>${data.time}</span>
        </div>
        <div class="reactions"></div>
      </div>
    `;
  }else{
    message.innerHTML = `
      <div class="bubble">
        <div class="msg-header-row" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <div style="flex:1"></div>
          <button class="message-options-btn" data-message-id="${data.id}" aria-label="More options">⋯</button>
        </div>
        ${replyHTML}
        ${bodyHTML}
        <div class="msg-bottom">
          <span>${data.time}</span>
          <span class="ticks">✓✓</span>
        </div>
        <div class="reactions"></div>
      </div>
    `;
  }

  // append + scroll
  chatArea.appendChild(message);
  chatArea.appendChild(typingBox);
  chatArea.scrollTop = chatArea.scrollHeight;

  // message option button (three dots menu)
  const optionBtn = message.querySelector(".message-options-btn");
  if(optionBtn){
    optionBtn.addEventListener("click", (e) => {
      openMessageMenu(e, data, message);
    });
  }

  // reply button
  const replyBtn = message.querySelector(".reply-btn");
  if(replyBtn){
    replyBtn.addEventListener("click", () => {
      replyTo = data.type === "image" ? "📷 Photo" : data.text;
      replyBox.classList.remove("hidden");
      document.querySelector(".reply-text").innerText = "↩ Replying to " + data.name;
    });
  }

  // react button
  const reactBtn = message.querySelector(".react-btn");
  if(reactBtn){
    reactBtn.addEventListener("click", (e) => { openReactionPopup(e, data.id); });
  }

  // edit button
  const editBtn = message.querySelector(".edit-btn");
  if(editBtn){
    editBtn.addEventListener("click", () => {
      currentEditText = message.querySelector(".message-text");
      editInput.value = currentEditText.innerText.trim();
      editOverlay.classList.remove("hidden");
    });
  }

  // delete button
  const deleteBtn = message.querySelector(".delete-btn");
  if(deleteBtn){
    deleteBtn.addEventListener("click", () => {
      message.remove();
      delete messageElements[data.id];
    });
  }

  // copy button
  const copyBtn = message.querySelector(".copy-btn");
  if(copyBtn){
    copyBtn.addEventListener("click", async () => {
      try{
        const imgEl = message.querySelector('.chat-image');
        const textEl = message.querySelector('.message-text');
        const content = imgEl ? '[Photo]' : (textEl ? textEl.innerText.trim() : '');
        await navigator.clipboard.writeText(content);
        showToast('Copied to clipboard');
      }catch(err){
        showToast('Copy failed');
      }
    });
  }

}

function openMessageMenu(e, data, messageEl){
  const rect = e.currentTarget.getBoundingClientRect();
  messageMenu.innerHTML = `
    ${data.name === username ? '' : '<button data-menu-action="react"><span>😊</span> React</button>'}
    ${data.name === username ? '' : '<button data-menu-action="reply"><span>↩</span> Reply</button>'}
    ${data.name === username && data.type !== "image" ? '<button data-menu-action="edit"><span>✎</span> Edit</button>' : ''}
    ${data.name === username ? '<button data-menu-action="delete"><span>🗑</span> Delete</button>' : ''}
  `;

  messageMenu.classList.remove("hidden");
  messageMenu.style.left = Math.min(rect.left, window.innerWidth - 240) + "px";
  messageMenu.style.top = Math.max(12, rect.top - 12) + "px";

  messageMenu.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", async () => {
      const action = btn.dataset.menuAction;

      if(action === "react"){
        messageMenu.classList.add("hidden");
        openReactionPopup({ target: e.currentTarget }, data.id);
        return;
      }

      if(action === "reply"){
        replyTo = data.type === "image" ? "📷 Photo" : data.text;
        replyBox.classList.remove("hidden");
        document.querySelector(".reply-text").innerText = "↩ Replying to " + data.name;
        messageMenu.classList.add("hidden");
        return;
      }

      if(action === "copy"){
        const imgEl = messageEl.querySelector('.chat-image');
        const textEl = messageEl.querySelector('.message-text');
        const content = imgEl ? '[Photo]' : (textEl ? textEl.innerText.trim() : '');
        try {
          await navigator.clipboard.writeText(content);
          showToast('Copied to clipboard');
        } catch (err) {
          showToast('Copy failed');
        }
        messageMenu.classList.add("hidden");
        return;
      }

      if(action === "edit"){
        currentEditText = messageEl.querySelector(".message-text");
        editInput.value = currentEditText.innerText.trim();
        editOverlay.classList.remove("hidden");
        messageMenu.classList.add("hidden");
        return;
      }

      if(action === "delete"){
        messageEl.remove();
        delete messageElements[data.id];
        messageMenu.classList.add("hidden");
      }
    });
  });
}

document.addEventListener("click", (event) => {
  if(!event.target.closest(".message-options-btn") && !event.target.closest(".message-menu")){
    messageMenu.classList.add("hidden");
  }
});

// ==========================
// ESCAPE HTML (safety)
// ==========================

function escapeHTML(str){

  const div =
  document.createElement("div");

  div.innerText = str;

  return div.innerHTML;

}

// ==========================
// REACTION POPUP
// ==========================

function openReactionPopup(e, messageId){

  reactionPopup.innerHTML = "";

  REACTION_EMOJIS.forEach(emoji => {

    const btn =
    document.createElement("button");

    btn.innerText = emoji;

    btn.addEventListener("click", () => {

      socket.emit("react-message", {

        messageId,
        emoji,
        user: username

      });

      reactionPopup.classList.add("hidden");

    });

    reactionPopup.appendChild(btn);

  });

  const rect =
  e.target.getBoundingClientRect();

  reactionPopup.style.top =
  (rect.top - 55 + window.scrollY) + "px";

  let leftPos = rect.left;

  if(leftPos + 220 > window.innerWidth){

    leftPos = window.innerWidth - 230;

  }

  reactionPopup.style.left =
  leftPos + "px";

  reactionPopup.classList.remove("hidden");

}

document.addEventListener("click", (e) => {

  if(
    !reactionPopup.contains(e.target) &&
    !e.target.classList.contains("react-btn")
  ){

    reactionPopup.classList.add("hidden");

  }

});

// ==========================
// CLOSE REPLY
// ==========================

closeReply.addEventListener(
"click",
() => {

  replyTo = null;

  replyBox.classList.add(
    "hidden"
  );

});

// ==========================
// MENU OPEN
// ==========================

menuBtn.addEventListener(
"click",
() => {

  menuOverlay.classList.remove(
    "hidden"
  );

  renderOnlineList();

  populateProfileEdit();

});

// desktop sidebar settings gear opens the same menu

if(desktopSettingsBtn){

  desktopSettingsBtn.addEventListener(
  "click",
  () => {

    menuOverlay.classList.remove("hidden");

    renderOnlineList();

    populateProfileEdit();

  });

}

// ==========================
// MENU CLOSE
// ==========================

closeMenu.addEventListener(
"click",
() => {

  menuOverlay.classList.add(
    "hidden"
  );

});

// ==========================
// CLOSE OUTSIDE
// ==========================

menuOverlay.addEventListener(
"click",
(e) => {

  if(e.target === menuOverlay){

    menuOverlay.classList.add(
      "hidden"
    );

  }

});

// ==========================
// DARK MODE
// ==========================

themeBtn.addEventListener(
"click",
() => {

  document.body.classList.toggle(
    "light"
  );

  if(
    document.body.classList.contains(
      "light"
    )
  ){

    themeBtn.innerText = "☀️";

  }else{

    themeBtn.innerText = "🌙";

  }

});

// ==========================
// TYPING
// ==========================

let typingTimeout;

messageInput.addEventListener(
"input",
() => {
  // typing indicator + enable/disable send
  socket.emit(
    "typing",
    username
  );

  toggleSendEnabled();

  clearTimeout(typingTimeout);

  typingTimeout =
  setTimeout(() => {

    socket.emit(
      "stop-typing"
    );

  },1000);

});

// ==========================
// SHOW TYPING
// ==========================

socket.on(
"show-typing",
(name) => {

  if(name !== username){

    typingBox.style.display =
    "flex";

    typingBox.querySelector("p")
    .innerText =
    name + " typing...";

  }

});

// ==========================
// HIDE TYPING
// ==========================

socket.on(
"hide-typing",
() => {

  typingBox.style.display =
  "none";

});

// ==========================
// ONLINE USERS
// ==========================

socket.on(
"online-users",
(count) => {

  onlineCount.innerText =
  "🟢 " +
  count +
  " online now";

});

// ==========================
// USER LIST (who is online)
// ==========================

socket.on(
"user-list",
(list) => {

  onlineUsersData = list;

  renderOnlineList();

  // if peer in an open private chat went offline, notify

  if(
    currentPrivatePeerId &&
    !onlineUsersData.find(u => u.id === currentPrivatePeerId)
  ){

    privateChatStatus.innerText =
    "⚠️ User went offline";

  }

});

function renderOnlineList(){

  // update sidebar "N people online" label

  if(sidebarOnlineCount){

    sidebarOnlineCount.innerText =
    "🟢 " +
    onlineUsersData.length +
    " people online";

  }

  const targets =
  [onlineListEl, onlineListDesktopEl].filter(Boolean);

  targets.forEach(container => {

    renderOnlineListInto(container);

  });

}

function renderOnlineListInto(container){

  container.innerHTML = "";

  if(onlineUsersData.length === 0){

    container.innerHTML =
    `<div class="online-empty">No one online</div>`;

    return;

  }

  onlineUsersData.forEach(user => {

    const row =
    document.createElement("div");

    row.classList.add("online-row");

    const isMe = user.name === username;

    const avatarHTML =
    user.avatar
    ? `<span class="online-dot online-dot-photo"
        style="background-image:url(${user.avatar});background-size:cover;background-position:center;">
       </span>`
    : `<span class="online-dot"
        style="background:${user.color}">
       </span>`;

    row.innerHTML = `

      <div class="online-left">

        ${avatarHTML}

        <span class="online-name">
          ${escapeHTML(user.name)}
          ${isMe ? "(You)" : ""}
        </span>

      </div>

    `;

    if(!isMe){

      const btnGroup =
      document.createElement("div");

      btnGroup.classList.add("online-btn-group");

      const lockBtn =
      document.createElement("button");

      lockBtn.classList.add("private-chat-btn");

      lockBtn.title = "Private Encrypted Chat";

      lockBtn.innerText = "🔒";

      lockBtn.addEventListener("click", () => {

        openPrivateChat(

          user.id,
          user.name,
          user.color,
          user.avatar

        );

        menuOverlay.classList.add("hidden");

      });

      const callBtn =
      document.createElement("button");

      callBtn.classList.add("call-user-btn");

      callBtn.innerText = "📞";

      callBtn.addEventListener("click", () => {

        startCall(user.id, user.name);

        menuOverlay.classList.add("hidden");

      });

      btnGroup.appendChild(lockBtn);
      btnGroup.appendChild(callBtn);

      row.appendChild(btnGroup);

    }

    container.appendChild(row);

  });

}

// ==========================
// IMAGE SHARE
// ==========================

imageBtn.addEventListener(
"click",
() => {

  imageInput.click();

});

imageInput.addEventListener(
"change",
() => {

  const file = imageInput.files[0];

  if(!file) return;

  if(!file.type.startsWith("image/")){

    alert("Please select an image file");

    return;

  }

  // limit ~5MB

  if(file.size > 5 * 1024 * 1024){

    alert("Image too large, choose under 5MB");

    return;

  }

  const reader = new FileReader();

  reader.onload = () => {

    const data = {

      id: generateId(),
      type: "image",
      name: username,
      color: userColor,
      avatar: userAvatarData,
      image: reader.result,
      time: getTime(),
      reply: replyTo

    };

    socket.emit(
      "send-message",
      data
    );

    replyTo = null;

    replyBox.classList.add("hidden");

  };

  reader.readAsDataURL(file);

  imageInput.value = "";

});

// ==========================
// EMOJI PICKER (for input)
// ==========================

function buildEmojiPanel(){

  emojiPanel.innerHTML = "";

  EMOJI_LIST.forEach(emoji => {

    const btn =
    document.createElement("button");

    btn.innerText = emoji;

    btn.addEventListener("click", () => {

      messageInput.value += emoji;

      messageInput.focus();

    });

    emojiPanel.appendChild(btn);

  });

}

buildEmojiPanel();

emojiBtn.addEventListener(
"click",
() => {

  emojiPanel.classList.toggle("hidden");

});

document.addEventListener("click", (e) => {

  if(
    !emojiPanel.contains(e.target) &&
    e.target !== emojiBtn
  ){

    emojiPanel.classList.add("hidden");

  }

});

// ==========================
// EDIT SAVE
// ==========================

document.querySelector(
".save-btn"
).addEventListener(
"click",
() => {

  if(currentEditText){

    currentEditText.innerText =
    editInput.value;

  }

  editOverlay.classList.add(
    "hidden"
  );

});

// ==========================
// EDIT CANCEL
// ==========================

document.querySelector(
".cancel-btn"
).addEventListener(
"click",
() => {

  editOverlay.classList.add(
    "hidden"
  );

});

// ==========================
// TIME
// ==========================

function getTime(){

  const now = new Date();

  let hours =
  now.getHours();

  let minutes =
  now.getMinutes();

  minutes =
  minutes < 10
  ? "0" + minutes
  : minutes;

  return hours + ":" + minutes;

}

// ==========================================================
// VOICE CALL (WebRTC) - FREE, NO PAID API, USES PUBLIC STUN
// ==========================================================

const ICE_SERVERS = {

  iceServers: [
    { urls: "stun:stun.l.google.com:19302" }
  ]

};

let peerConnection = null;
let localStream = null;
let currentCallTargetId = null;
let currentCallTargetName = "";
let isMuted = false;

// ------- START OUTGOING CALL -------

async function startCall(targetId, targetName){

  if(peerConnection){

    alert("Already in a call");

    return;

  }

  try{

    localStream =
    await navigator.mediaDevices.getUserMedia({

      audio: true

    });

  }catch(err){

    alert("Microphone access denied / not available");

    return;

  }

  currentCallTargetId = targetId;
  currentCallTargetName = targetName;

  peerConnection =
  new RTCPeerConnection(ICE_SERVERS);

  localStream.getTracks().forEach(track => {

    peerConnection.addTrack(track, localStream);

  });

  peerConnection.onicecandidate = (e) => {

    if(e.candidate){

      socket.emit("ice-candidate", {

        to: targetId,
        candidate: e.candidate

      });

    }

  };

  peerConnection.ontrack = (e) => {

    playRemoteAudio(e.streams[0]);

  };

  const offer =
  await peerConnection.createOffer();

  await peerConnection.setLocalDescription(offer);

  socket.emit("call-user", {

    to: targetId,
    offer: offer,
    fromName: username

  });

  showActiveCallBar(targetName, "Calling...");

}

// ------- INCOMING CALL -------

let pendingOffer = null;
let pendingCallerId = null;

socket.on("incoming-call", ({ from, fromName, offer }) => {

  if(peerConnection){

    // already in a call, auto reject

    socket.emit("call-reject", { to: from });

    return;

  }

  pendingOffer = offer;
  pendingCallerId = from;

  incomingCallerName.innerText =
  fromName + " is calling...";

  incomingCallModal.classList.remove("hidden");

  currentCallTargetName = fromName;

});

// ------- ACCEPT CALL -------

acceptCallBtn.addEventListener("click", async () => {

  incomingCallModal.classList.add("hidden");

  try{

    localStream =
    await navigator.mediaDevices.getUserMedia({

      audio: true

    });

  }catch(err){

    alert("Microphone access denied / not available");

    socket.emit("call-reject", { to: pendingCallerId });

    return;

  }

  currentCallTargetId = pendingCallerId;

  peerConnection =
  new RTCPeerConnection(ICE_SERVERS);

  localStream.getTracks().forEach(track => {

    peerConnection.addTrack(track, localStream);

  });

  peerConnection.onicecandidate = (e) => {

    if(e.candidate){

      socket.emit("ice-candidate", {

        to: currentCallTargetId,
        candidate: e.candidate

      });

    }

  };

  peerConnection.ontrack = (e) => {

    playRemoteAudio(e.streams[0]);

  };

  await peerConnection.setRemoteDescription(

    new RTCSessionDescription(pendingOffer)

  );

  const answer =
  await peerConnection.createAnswer();

  await peerConnection.setLocalDescription(answer);

  socket.emit("call-answer", {

    to: currentCallTargetId,
    answer: answer

  });

  showActiveCallBar(currentCallTargetName, "Connected");

});

// ------- REJECT CALL -------

rejectCallBtn.addEventListener("click", () => {

  incomingCallModal.classList.add("hidden");

  if(pendingCallerId){

    socket.emit("call-reject", { to: pendingCallerId });

  }

  pendingOffer = null;
  pendingCallerId = null;

});

// ------- CALL ANSWERED (on caller side) -------

socket.on("call-answered", async ({ from, answer }) => {

  if(!peerConnection) return;

  await peerConnection.setRemoteDescription(

    new RTCSessionDescription(answer)

  );

  activeCallStatus.innerText = "Connected";

});

// ------- ICE CANDIDATE -------

socket.on("ice-candidate", async ({ candidate }) => {

  if(!peerConnection || !candidate) return;

  try{

    await peerConnection.addIceCandidate(

      new RTCIceCandidate(candidate)

    );

  }catch(err){

    console.log("ICE error", err);

  }

});

// ------- CALL REJECTED -------

socket.on("call-rejected", () => {

  alert(currentCallTargetName + " rejected the call");

  endCallCleanup();

});

// ------- CALL ENDED (remote) -------

socket.on("call-ended", ({ from }) => {

  if(
    from === currentCallTargetId ||
    from === pendingCallerId
  ){

    endCallCleanup();

    incomingCallModal.classList.add("hidden");

  }

});

// ------- END CALL BUTTON -------

endCallBtn.addEventListener("click", () => {

  if(currentCallTargetId){

    socket.emit("call-end", {

      to: currentCallTargetId

    });

  }

  endCallCleanup();

});

// ------- MUTE BUTTON -------

muteCallBtn.addEventListener("click", () => {

  if(!localStream) return;

  isMuted = !isMuted;

  localStream.getAudioTracks().forEach(track => {

    track.enabled = !isMuted;

  });

  muteCallBtn.innerText =
  isMuted ? "🔇" : "🎤";

});

// ------- CLEANUP -------

function endCallCleanup(){

  if(peerConnection){

    peerConnection.close();

    peerConnection = null;

  }

  if(localStream){

    localStream.getTracks().forEach(t => t.stop());

    localStream = null;

  }

  currentCallTargetId = null;
  pendingOffer = null;
  pendingCallerId = null;
  isMuted = false;

  muteCallBtn.innerText = "🎤";

  activeCallBar.classList.add("hidden");

  const remoteAudio =
  document.getElementById("remoteAudio");

  if(remoteAudio){

    remoteAudio.srcObject = null;

  }

}

// ------- SHOW ACTIVE CALL UI -------

function showActiveCallBar(name, status){

  activeCallName.innerText =
  "📞 " + name;

  activeCallStatus.innerText = status;

  activeCallBar.classList.remove("hidden");

}

// ------- PLAY REMOTE AUDIO -------

function playRemoteAudio(stream){

  let remoteAudio =
  document.getElementById("remoteAudio");

  if(!remoteAudio){

    remoteAudio =
    document.createElement("audio");

    remoteAudio.id = "remoteAudio";

    remoteAudio.autoplay = true;

    document.body.appendChild(remoteAudio);

  }

  remoteAudio.srcObject = stream;

  activeCallStatus.innerText = "Connected";

}

// ==========================================================
// PROFILE EDIT (in side menu)
// ==========================================================

const menuAvatar =
document.getElementById("menuAvatar");

const menuNameInput =
document.getElementById("menuNameInput");

const menuColorEls =
document.querySelectorAll(".menu-color");

const saveProfileBtn =
document.getElementById("saveProfileBtn");

let menuSelectedColor = userColor;

// avatar photo staged in the menu editor (not yet saved)
let menuAvatarDraft = userAvatarData;

function populateProfileEdit(){

  menuNameInput.value = username;

  menuSelectedColor = userColor;

  menuAvatarDraft = userAvatarData;

  renderMenuAvatar();

  menuColorEls.forEach(c => {

    c.classList.toggle(

      "active",
      c.dataset.color === userColor

    );

  });

  menuProfileError.classList.add("hidden");

}

function renderMenuAvatar(){

  menuAvatar.innerHTML = "";

  if(menuAvatarDraft){

    menuAvatar.style.backgroundImage =
    `url(${menuAvatarDraft})`;

    menuAvatar.style.backgroundSize = "cover";

    menuAvatar.style.backgroundPosition = "center";

  }else{

    menuAvatar.style.backgroundImage = "none";

    const val = menuNameInput.value.trim();

    menuAvatar.innerText =
    val ? val[0].toUpperCase() : "A";

    menuAvatar.style.background =
    menuSelectedColor;

  }

}

menuNameInput.addEventListener("input", () => {

  renderMenuAvatar();

});

menuColorEls.forEach(c => {

  c.addEventListener("click", () => {

    menuColorEls.forEach(el => {

      el.classList.remove("active");

    });

    c.classList.add("active");

    menuSelectedColor = c.dataset.color;

    renderMenuAvatar();

  });

});

// -------- PHOTO UPLOAD (menu) --------

menuAvatar.addEventListener("click", () => {

  menuAvatarInput.click();

});

menuAvatarInput.addEventListener("change", async () => {

  const file = menuAvatarInput.files[0];

  if(!file) return;

  if(!file.type.startsWith("image/")){

    showToast("Please select an image file");

    return;

  }

  try{

    menuAvatarDraft =
    await resizeImageToDataURL(file, 200, 0.82);

    renderMenuAvatar();

  }catch(err){

    showToast("Couldn't load that photo, try another");

  }

  menuAvatarInput.value = "";

});

// -------- SAVE PROFILE --------

saveProfileBtn.addEventListener("click", () => {

  const newName =
  menuNameInput.value.trim();

  if(newName === ""){

    showToast("Name can't be empty");

    return;

  }

  if(newName.length > 15){

    showToast("Name too long (max 15 chars)");

    return;

  }

  menuProfileError.classList.add("hidden");

  pendingProfileName = newName;
  pendingProfileColor = menuSelectedColor;
  pendingProfileAvatar = menuAvatarDraft;

  socket.emit("update-profile", {

    name: newName,
    color: menuSelectedColor,
    avatar: menuAvatarDraft

  });

});

let pendingProfileName = null;
let pendingProfileColor = null;
let pendingProfileAvatar = undefined;

socket.on("profile-update-accepted", () => {

  username = pendingProfileName;
  userColor = pendingProfileColor;
  userAvatarData = pendingProfileAvatar;

  localStorage.setItem("chatName", username);
  localStorage.setItem("chatColor", userColor);

  if(userAvatarData){

    localStorage.setItem("chatAvatar", userAvatarData);

  }else{

    localStorage.removeItem("chatAvatar");

  }

  setMyProfileVisual();

  showToast("Profile updated ✓");

});

socket.on("profile-update-rejected", ({ reason }) => {

  menuProfileError.innerText =
  reason === "taken"
  ? "That name is already in use by another active session."
  : "Couldn't update profile, try again.";

  menuProfileError.classList.remove("hidden");

});

// ==========================================================
// SETTINGS: SOUND TOGGLE
// ==========================================================

const soundToggle =
document.getElementById("soundToggle");

soundToggle.checked =
localStorage.getItem("chatSound") !== "off";

soundToggle.addEventListener("change", () => {

  localStorage.setItem(

    "chatSound",
    soundToggle.checked ? "on" : "off"

  );

});

// ==========================================================
// SETTINGS: DESKTOP NOTIFICATIONS TOGGLE
// ==========================================================

const notifyToggle =
document.getElementById("notifyToggle");

notifyToggle.checked =
localStorage.getItem("chatNotify") === "on" &&
typeof Notification !== "undefined" &&
Notification.permission === "granted";

notifyToggle.addEventListener("change", async () => {

  if(!notifyToggle.checked){

    localStorage.setItem("chatNotify", "off");

    return;

  }

  if(typeof Notification === "undefined"){

    showToast("Notifications not supported here");

    notifyToggle.checked = false;

    return;

  }

  const perm =
  await Notification.requestPermission();

  if(perm === "granted"){

    localStorage.setItem("chatNotify", "on");

    showToast("Notifications enabled ✓");

  }else{

    localStorage.setItem("chatNotify", "off");

    notifyToggle.checked = false;

    showToast("Notification permission denied");

  }

});

// ==========================================================
// SETTINGS: CLEAR CHAT (local only)
// ==========================================================

const clearChatBtn =
document.getElementById("clearChatBtn");

clearChatBtn.addEventListener("click", () => {
  const ok = confirm(
    "Clear chat on your screen? (This won't delete it for others)"
  );
  if(!ok) return;
  const allMessages = chatArea.querySelectorAll(".message");  allMessages.forEach(m => m.remove());
  for(const key in messageElements){ delete messageElements[key]; }
  // clear persisted local messages as well
  clearLocalMessages();
  showToast("Chat cleared 🗑");
});

// ==========================================================
// SETTINGS: EXPORT CHAT
// ==========================================================

const exportChatBtn =
document.getElementById("exportChatBtn");

exportChatBtn.addEventListener("click", () => {

  const allMessages =
  chatArea.querySelectorAll(".message");

  if(allMessages.length === 0){

    showToast("No messages to export");

    return;

  }

  let lines = [];

  lines.push("ChatWave Chat Export");
  lines.push("Exported: " + new Date().toLocaleString());
  lines.push("======================================");

  allMessages.forEach(m => {

    if(m.classList.contains("system-msg")){

      const sysText =
      m.querySelector(".system-bubble");

      if(sysText){

        lines.push("* " + sysText.innerText.trim());

      }

      return;

    }

    const nameEl = m.querySelector("h4");

    const senderName =
    nameEl ? nameEl.innerText.trim() : username;

    const timeEl = m.querySelector(".msg-bottom span");

    const time =
    timeEl ? timeEl.innerText.trim() : "";

    const imgEl = m.querySelector(".chat-image");

    const textEl = m.querySelector(".message-text");

    const content =
    imgEl
    ? "[Photo]"
    : (textEl ? textEl.innerText.trim() : "");

    lines.push(`[${time}] ${senderName}: ${content}`);

  });

  const blob = new Blob(

    [lines.join("\n")],
    { type: "text/plain" }

  );

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;

  a.download =
  "chatwave-chat-" +
  new Date().toISOString().slice(0, 10) +
  ".txt";

  document.body.appendChild(a);

  a.click();

  a.remove();

  URL.revokeObjectURL(url);

  showToast("Chat exported ✓");

});

// ==========================================================
// SETTINGS: COPY INVITE LINK
// ==========================================================

const copyLinkBtn =
document.getElementById("copyLinkBtn");

copyLinkBtn.addEventListener("click", async () => {

  const link = window.location.href;

  try{

    await navigator.clipboard.writeText(link);

    showToast("Link copied! Share on same WiFi 🔗");

  }catch(err){

    // fallback for older browsers

    const temp = document.createElement("input");

    document.body.appendChild(temp);

    temp.value = link;

    temp.select();

    document.execCommand("copy");

    temp.remove();

    showToast("Link copied! Share on same WiFi 🔗");

  }

});

// ==========================================================
// SETTINGS: SWITCH PROFILE / LOGOUT
// ==========================================================

const switchProfileBtn =
document.getElementById("switchProfileBtn");

switchProfileBtn.addEventListener("click", () => {

  const ok = confirm(

    "Switch profile? You'll be taken back to the start screen."

  );

  if(!ok) return;

  localStorage.removeItem("chatName");
  localStorage.removeItem("chatColor");

  window.location.reload();

});

// ==========================================================
// TOAST HELPER
// ==========================================================

const toast =
document.getElementById("toast");

let toastTimeout;

function showToast(msg){

  toast.innerText = msg;

  toast.classList.remove("hidden");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {

    toast.classList.add("hidden");

  }, 2200);

}

// ==========================================================
// PRIVATE END-TO-END ENCRYPTED CHAT (ECDH + AES-GCM)
// Server only ever sees ciphertext + IV — it cannot decrypt.
// ==========================================================

// -------- ELEMENTS --------

const privateChatOverlay =
document.getElementById("privateChatOverlay");

const privateChatBox =
document.getElementById("privateChatBox");

const closePrivateChat =
document.getElementById("closePrivateChat");

const privateAvatar =
document.getElementById("privateAvatar");

const privateChatName =
document.getElementById("privateChatName");

const privateChatStatus =
document.getElementById("privateChatStatus");

const privateBgBtn =
document.getElementById("privateBgBtn");

const bgPicker =
document.getElementById("bgPicker");

const privateChatArea =
document.getElementById("privateChatArea");

const privateTypingBox =
document.getElementById("privateTypingBox");

const privateMessageInput =
document.getElementById("privateMessageInput");

const privateSendBtn =
document.getElementById("privateSendBtn");

const privateImageBtnEl =
document.querySelector(".private-image-btn");

const privateImageInput =
document.getElementById("privateImageInput");

const privateRequestBanner =
document.getElementById("privateRequestBanner");

const privateRequestText =
document.getElementById("privateRequestText");

const openPrivateRequestBtn =
document.getElementById("openPrivateRequestBtn");

const dismissPrivateRequestBtn =
document.getElementById("dismissPrivateRequestBtn");

// -------- STATE --------

let currentPrivatePeerId = null;

// peerId -> { peerName, peerColor, myKeyPair, sharedKey,
//             established, messages[], bg }
const privateSessions = {};

let bannerPeerId = null;

// ==========================================================
// CRYPTO HELPERS (Web Crypto API — built into every browser,
// free, no library needed)
// ==========================================================

function abToBase64(buf){

  let binary = "";

  const bytes = new Uint8Array(buf);

  for(let i = 0; i < bytes.byteLength; i++){

    binary += String.fromCharCode(bytes[i]);

  }

  return btoa(binary);

}

function base64ToAb(base64){

  const binary = atob(base64);

  const bytes = new Uint8Array(binary.length);

  for(let i = 0; i < binary.length; i++){

    bytes[i] = binary.charCodeAt(i);

  }

  return bytes.buffer;

}

async function generateECDHKeyPair(){

  return await crypto.subtle.generateKey(

    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey"]

  );

}

async function exportPublicKeyBase64(keyPair){

  const raw =
  await crypto.subtle.exportKey(

    "raw",
    keyPair.publicKey

  );

  return abToBase64(raw);

}

async function importPeerPublicKey(base64Key){

  const raw = base64ToAb(base64Key);

  return await crypto.subtle.importKey(

    "raw",
    raw,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    []

  );

}

async function deriveSharedAESKey(myPrivateKey, peerPublicKey){

  return await crypto.subtle.deriveKey(

    { name: "ECDH", public: peerPublicKey },
    myPrivateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]

  );

}

async function encryptForPeer(sharedKey, plaintext){

  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encoded =
  new TextEncoder().encode(plaintext);

  const cipherBuf =
  await crypto.subtle.encrypt(

    { name: "AES-GCM", iv: iv },
    sharedKey,
    encoded

  );

  return {

    cipher: abToBase64(cipherBuf),
    iv: abToBase64(iv.buffer)

  };

}

async function decryptFromPeer(sharedKey, cipherB64, ivB64){

  const cipherBuf = base64ToAb(cipherB64);

  const ivBuf = new Uint8Array(base64ToAb(ivB64));

  const plainBuf =
  await crypto.subtle.decrypt(

    { name: "AES-GCM", iv: ivBuf },
    sharedKey,
    cipherBuf

  );

  return new TextDecoder().decode(plainBuf);

}

// ==========================================================
// OPEN A PRIVATE CHAT (starts handshake if new)
// ==========================================================

async function openPrivateChat(peerId, peerName, peerColor, peerAvatar){

  currentPrivatePeerId = peerId;

  privateChatName.innerText = peerName;

  privateAvatar.innerHTML = "";

  if(peerAvatar){

    privateAvatar.style.backgroundImage =
    `url(${peerAvatar})`;

    privateAvatar.style.backgroundSize = "cover";

    privateAvatar.style.backgroundPosition = "center";

  }else{

    privateAvatar.style.backgroundImage = "none";

    privateAvatar.innerText =
    peerName[0].toUpperCase();

    privateAvatar.style.background =
    peerColor || "#4a6cf7";

  }

  privateChatOverlay.classList.remove("hidden");

  bgPicker.classList.add("hidden");

  let session = privateSessions[peerId];

  const savedBg =
  localStorage.getItem("privateBg_" + peerName) ||
  "default";

  applyPrivateBg(savedBg);

  if(!session){

    session = privateSessions[peerId] = {

      peerName: peerName,
      peerColor: peerColor,
      peerAvatar: peerAvatar || null,
      myKeyPair: null,
      sharedKey: null,
      established: false,
      messages: [],
      bg: savedBg

    };

    clearPrivateChatArea();

    privateChatStatus.innerText =
    "🔒 Establishing secure connection...";

    try{

      session.myKeyPair =
      await generateECDHKeyPair();

      const pubB64 =
      await exportPublicKeyBase64(session.myKeyPair);

      socket.emit("private-key-exchange", {

        to: peerId,
        publicKey: pubB64,
        fromName: username

      });

    }catch(err){

      privateChatStatus.innerText =
      "⚠️ Encryption not supported on this browser";

    }

  }else{

    clearPrivateChatArea();

    privateChatStatus.innerText =
    session.established
    ? "🔒 Secure - end-to-end encrypted"
    : "🔒 Establishing secure connection...";

    session.messages.forEach(m => {

      renderPrivateMessage(m);

    });

    scrollPrivateChatBottom();

  }

}

// ==========================================================
// INCOMING KEY EXCHANGE
// ==========================================================

socket.on(
"private-key-exchange",
async ({ from, fromName, publicKey }) => {

  let session = privateSessions[from];

  if(!session){

    // WE ARE THE RECEIVER — first contact

    const knownPeer =
    onlineUsersData.find(u => u.id === from);

    session = privateSessions[from] = {

      peerName: fromName,
      peerColor: (knownPeer && knownPeer.color) || "#4a6cf7",
      peerAvatar: (knownPeer && knownPeer.avatar) || null,
      myKeyPair: null,
      sharedKey: null,
      established: false,
      messages: [],
      bg:
      localStorage.getItem("privateBg_" + fromName) ||
      "default"

    };

    try{

      session.myKeyPair =
      await generateECDHKeyPair();

      const peerPubKey =
      await importPeerPublicKey(publicKey);

      session.sharedKey =
      await deriveSharedAESKey(

        session.myKeyPair.privateKey,
        peerPubKey

      );

      session.established = true;

      const myPubB64 =
      await exportPublicKeyBase64(session.myKeyPair);

      socket.emit("private-key-exchange", {

        to: from,
        publicKey: myPubB64,
        fromName: username

      });

      if(currentPrivatePeerId !== from){

        showPrivateRequestBanner(

          from,
          fromName,
          false

        );

      }else{

        privateChatStatus.innerText =
        "🔒 Secure - end-to-end encrypted";

      }

    }catch(err){

      console.log("E2E setup error", err);

    }

  }else if(!session.established){

    // WE INITIATED — this is the peer's reply

    try{

      const peerPubKey =
      await importPeerPublicKey(publicKey);

      session.sharedKey =
      await deriveSharedAESKey(

        session.myKeyPair.privateKey,
        peerPubKey

      );

      session.established = true;

      if(currentPrivatePeerId === from){

        privateChatStatus.innerText =
        "🔒 Secure - end-to-end encrypted";

      }

    }catch(err){

      console.log("E2E derive error", err);

    }

  }

});

// ==========================================================
// INCOMING ENCRYPTED MESSAGE
// ==========================================================

socket.on(
"private-message",
async ({ from, fromName, cipher, iv, type, time }) => {

  const session = privateSessions[from];

  if(!session || !session.sharedKey) return;

  try{

    const plaintext =
    await decryptFromPeer(

      session.sharedKey,
      cipher,
      iv

    );

    const msgData = {

      mine: false,
      type: type,
      content: plaintext,
      time: time,
      senderName: fromName

    };

    session.messages.push(msgData);

    if(currentPrivatePeerId === from){

      renderPrivateMessage(msgData);

      scrollPrivateChatBottom();

    }else{

      showPrivateRequestBanner(

        from,
        fromName,
        true

      );

      playNotifySound();

    }

  }catch(err){

    console.log("decrypt failed", err);

  }

});

// ==========================================================
// PRIVATE TYPING
// ==========================================================

let privateTypingTimeout;

privateMessageInput.addEventListener(
"input",
() => {

  if(currentPrivatePeerId){

    socket.emit("private-typing", {

      to: currentPrivatePeerId

    });

  }

});

socket.on(
"private-typing",
({ from }) => {

  if(currentPrivatePeerId !== from) return;

  privateTypingBox.style.display = "flex";

  clearTimeout(privateTypingTimeout);

  privateTypingTimeout = setTimeout(() => {

    privateTypingBox.style.display = "none";

  }, 1500);

});

// ==========================================================
// PEER SESSION ENDED (e.g. they disconnected)
// ==========================================================

socket.on(
"private-session-end",
({ from }) => {

  delete privateSessions[from];

  if(currentPrivatePeerId === from){

    privateChatStatus.innerText =
    "⚠️ Chat ended";

  }

});

// ==========================================================
// SEND PRIVATE TEXT MESSAGE
// ==========================================================

async function sendPrivateMessageText(){

  const text =
  privateMessageInput.value.trim();

  if(text === "" || !currentPrivatePeerId) return;

  const session =
  privateSessions[currentPrivatePeerId];

  if(!session || !session.sharedKey){

    showToast(

      "Still establishing secure connection..."

    );

    return;

  }

  const { cipher, iv } =
  await encryptForPeer(session.sharedKey, text);

  socket.emit("private-message", {

    to: currentPrivatePeerId,
    cipher: cipher,
    iv: iv,
    type: "text",
    fromName: username,
    time: getTime()

  });

  const msgData = {

    mine: true,
    type: "text",
    content: text,
    time: getTime(),
    senderName: username

  };

  session.messages.push(msgData);

  renderPrivateMessage(msgData);

  scrollPrivateChatBottom();

  privateMessageInput.value = "";

}

privateSendBtn.addEventListener(
"click",
sendPrivateMessageText
);

privateMessageInput.addEventListener(
"keypress",
(e) => {

  if(e.key === "Enter"){

    sendPrivateMessageText();

  }

});

// ==========================================================
// SEND PRIVATE PHOTO (also encrypted)
// ==========================================================

privateImageBtnEl.addEventListener(
"click",
() => {

  privateImageInput.click();

});

privateImageInput.addEventListener(
"change",
async () => {

  const file = privateImageInput.files[0];

  if(!file) return;

  if(!file.type.startsWith("image/")){

    showToast("Please select an image file");

    return;

  }

  if(file.size > 5 * 1024 * 1024){

    showToast("Image too large, choose under 5MB");

    return;

  }

  const session =
  privateSessions[currentPrivatePeerId];

  if(!session || !session.sharedKey){

    showToast(

      "Still establishing secure connection..."

    );

    return;

  }

  const reader = new FileReader();

  reader.onload = async () => {

    const { cipher, iv } =
    await encryptForPeer(

      session.sharedKey,
      reader.result

    );

    socket.emit("private-message", {

      to: currentPrivatePeerId,
      cipher: cipher,
      iv: iv,
      type: "image",
      fromName: username,
      time: getTime()

    });

    const msgData = {

      mine: true,
      type: "image",
      content: reader.result,
      time: getTime(),
      senderName: username

    };

    session.messages.push(msgData);

    renderPrivateMessage(msgData);

    scrollPrivateChatBottom();

  };

  reader.readAsDataURL(file);

  privateImageInput.value = "";

});

// ==========================================================
// RENDER PRIVATE MESSAGE
// ==========================================================

function renderPrivateMessage(data){

  const el =
  document.createElement("div");

  el.classList.add("private-message");

  if(data.mine){

    el.classList.add("mine");

  }

  let bodyHTML = "";

  if(data.type === "image"){

    bodyHTML =
    `<img class="chat-image" src="${data.content}" alt="photo">`;

  }else{

    bodyHTML =
    `<p>${escapeHTML(data.content)}</p>`;

  }

  el.innerHTML = `

    <div class="private-bubble">

      ${bodyHTML}

      <span class="private-time">
        ${data.time} 🔒
      </span>

    </div>

  `;

  privateChatArea.appendChild(el);

  privateChatArea.appendChild(privateTypingBox);

}

function clearPrivateChatArea(){

  const msgs =
  privateChatArea.querySelectorAll(".private-message");

  msgs.forEach(m => m.remove());

}

function scrollPrivateChatBottom(){

  privateChatArea.scrollTop =
  privateChatArea.scrollHeight;

}

// ==========================================================
// CLOSE PRIVATE CHAT
// ==========================================================

closePrivateChat.addEventListener(
"click",
() => {

  privateChatOverlay.classList.add("hidden");

  currentPrivatePeerId = null;

});

// ==========================================================
// LOVELY BACKGROUND PICKER
// ==========================================================

privateBgBtn.addEventListener(
"click",
() => {

  bgPicker.classList.toggle("hidden");

});

document.querySelectorAll(".bg-swatch").forEach(sw => {

  sw.addEventListener("click", () => {

    const bgName = sw.dataset.bg;

    applyPrivateBg(bgName);

    if(currentPrivatePeerId){

      const session =
      privateSessions[currentPrivatePeerId];

      if(session){

        session.bg = bgName;

        localStorage.setItem(

          "privateBg_" + session.peerName,
          bgName

        );

      }

    }

  });

});

function applyPrivateBg(bgName){

  privateChatBox.classList.remove(

    "bg-sunset",
    "bg-galaxy",
    "bg-rose",
    "bg-aurora",
    "bg-hearts",
    "bg-golden",
    "bg-ocean"

  );

  if(bgName !== "default"){

    privateChatBox.classList.add("bg-" + bgName);

  }

  document.querySelectorAll(".bg-swatch").forEach(s => {

    s.classList.toggle(

      "active",
      s.dataset.bg === bgName

    );

  });

}

// ==========================================================
// PRIVATE CHAT REQUEST BANNER
// ==========================================================

function showPrivateRequestBanner(peerId, peerName, isMessage){

  bannerPeerId = peerId;

  privateRequestText.innerText =
  isMessage
  ? "🔒 New private message from " + peerName
  : "🔒 " + peerName + " started a private chat with you";

  privateRequestBanner.classList.remove("hidden");

}

openPrivateRequestBtn.addEventListener(
"click",
() => {

  if(bannerPeerId){

    const session =
    privateSessions[bannerPeerId];

    if(session){

      openPrivateChat(

        bannerPeerId,
        session.peerName,
        session.peerColor,
        session.peerAvatar

      );

    }

  }

  privateRequestBanner.classList.add("hidden");

});

dismissPrivateRequestBtn.addEventListener(
"click",
() => {

  privateRequestBanner.classList.add("hidden");

});
