// ==========================
// IMPORTS
// ==========================

const express = require("express");

const http = require("http");

const path = require("path");

const { Server } = require("socket.io");

// ==========================
// APP
// ==========================

const app = express();

const server = http.createServer(app);

const io = new Server(server, {

  maxHttpBufferSize: 8 * 1024 * 1024 // allow images upto ~8MB

});

// ==========================
// PORT
// ==========================

const PORT = process.env.PORT || 3000;

// ==========================
// STATIC FILES
// ==========================

app.use(
  express.static(
    path.join(__dirname, "public")
  )
);

// ==========================
// HOME ROUTE
// ==========================

app.get("/", (req, res) => {

  res.sendFile(
    path.join(
      __dirname,
      "public",
      "index.html"
    )
  );

});

// ==========================
// ONLINE USERS
// ==========================

let onlineUsers = 0;

// socket.id -> { name, color, avatar }
const userMap = new Map();

// lowercased username -> socket.id  (enforces one active login per name)
const activeUsernames = new Map();

// messageId -> { emoji: Set(usernames) }
const messageReactions = new Map();

function getUserList(){

  return Array.from(userMap.entries()).map(
    ([id, u]) => ({

      id,
      name: u.name,
      color: u.color,
      avatar: u.avatar || null

    })
  );

}

// ==========================
// SOCKET CONNECTION
// ==========================

io.on("connection", (socket) => {

  console.log(
    "User Connected:",
    socket.id
  );

  // ==========================
  // JOIN USER
  // ==========================

  socket.on(
    "join-user",
    (userData) => {

      const rawName =
      (userData && userData.name || "").trim();

      const nameKey = rawName.toLowerCase();

      if(!rawName){

        socket.emit("join-rejected", {

          reason: "invalid"

        });

        return;

      }

      // ---- ONE ACTIVE LOGIN PER NAME ----

      if(activeUsernames.has(nameKey)){

        socket.emit("join-rejected", {

          reason: "taken"

        });

        return;

      }

      activeUsernames.set(nameKey, socket.id);

      socket.username = rawName;

      socket.userColor = userData.color;

      socket.userAvatar = userData.avatar || null;

      userMap.set(socket.id, {

        name: rawName,
        color: userData.color,
        avatar: socket.userAvatar

      });

      onlineUsers++;

      // SEND ONLINE COUNT

      io.emit(
        "online-users",
        onlineUsers
      );

      // SEND WHO IS ONLINE

      io.emit(
        "user-list",
        getUserList()
      );

      // CONFIRM TO THE JOINING CLIENT

      socket.emit("join-accepted");

      // JOIN MESSAGE

      io.emit(
        "receive-message",
        {

          id: "sys-" + Date.now(),

          name: "System",

          color: "#00c896",

          text:
          `${rawName} joined the chat 🚀`,

          time: getTime()

        }
      );

      console.log(
        rawName +
        " joined chat"
      );

    }
  );

  // ==========================
  // UPDATE PROFILE (name/color/avatar change)
  // ==========================

  socket.on(
    "update-profile",
    (data) => {

      if(!data || !data.name) return;

      const newName = data.name.trim();

      const newKey = newName.toLowerCase();

      const oldKey =
      (socket.username || "").trim().toLowerCase();

      // if renaming to a name someone else is actively using, reject

      if(
        newKey !== oldKey &&
        activeUsernames.has(newKey)
      ){

        socket.emit("profile-update-rejected", {

          reason: "taken"

        });

        return;

      }

      if(newKey !== oldKey){

        activeUsernames.delete(oldKey);

        activeUsernames.set(newKey, socket.id);

      }

      socket.username = newName;

      socket.userColor = data.color || socket.userColor;

      if(data.avatar !== undefined){

        socket.userAvatar = data.avatar;

      }

      userMap.set(socket.id, {

        name: socket.username,
        color: socket.userColor,
        avatar: socket.userAvatar || null

      });

      io.emit(
        "user-list",
        getUserList()
      );

      socket.emit("profile-update-accepted");

    }
  );

  // ==========================
  // SEND MESSAGE (text or image)
  // ==========================

  socket.on(
    "send-message",
    (data) => {

      io.emit(
        "receive-message",
        data
      );

    }
  );

  // ==========================
  // MESSAGE REACTION (toggle)
  // ==========================

  socket.on(
    "react-message",
    ({ messageId, emoji, user }) => {

      if(!messageId || !emoji || !user) return;

      if(!messageReactions.has(messageId)){

        messageReactions.set(
          messageId,
          {}
        );

      }

      const reactions =
      messageReactions.get(messageId);

      if(!reactions[emoji]){

        reactions[emoji] = [];

      }

      const idx =
      reactions[emoji].indexOf(user);

      if(idx === -1){

        // add reaction

        reactions[emoji].push(user);

      }else{

        // remove reaction (toggle off)

        reactions[emoji].splice(idx, 1);

        if(reactions[emoji].length === 0){

          delete reactions[emoji];

        }

      }

      io.emit(
        "message-reaction-update",
        {

          messageId,
          reactions

        }
      );

    }
  );

  // ==========================
  // TYPING
  // ==========================

  socket.on(
    "typing",
    (name) => {

      socket.broadcast.emit(
        "show-typing",
        name
      );

    }
  );

  // ==========================
  // STOP TYPING
  // ==========================

  socket.on(
    "stop-typing",
    () => {

      socket.broadcast.emit(
        "hide-typing"
      );

    }
  );

  // ==========================================================
  // PRIVATE ENCRYPTED CHAT (E2E) — server only relays,
  // never sees plaintext, never stores messages.
  // ==========================================================

  // -------- KEY EXCHANGE (ECDH public keys) --------

  socket.on(
    "private-key-exchange",
    ({ to, publicKey, fromName }) => {

      if(!to || !publicKey) return;

      io.to(to).emit(
        "private-key-exchange",
        {

          from: socket.id,
          fromName: fromName || socket.username,
          publicKey: publicKey

        }
      );

    }
  );

  // -------- ENCRYPTED MESSAGE RELAY --------
  // 'cipher' and 'iv' are opaque base64 blobs to the server.
  // Server cannot decrypt them — no private key exists here.

  socket.on(
    "private-message",
    ({ to, cipher, iv, type, fromName, time }) => {

      if(!to || !cipher || !iv) return;

      io.to(to).emit(
        "private-message",
        {

          from: socket.id,
          fromName: fromName || socket.username,
          cipher: cipher,
          iv: iv,
          type: type || "text",
          time: time || getTime()

        }
      );

    }
  );

  // -------- PRIVATE TYPING INDICATOR --------

  socket.on(
    "private-typing",
    ({ to }) => {

      if(!to) return;

      io.to(to).emit(
        "private-typing",
        { from: socket.id }
      );

    }
  );

  // -------- END PRIVATE SESSION --------

  socket.on(
    "private-session-end",
    ({ to }) => {

      if(!to) return;

      io.to(to).emit(
        "private-session-end",
        { from: socket.id }
      );

    }
  );

  // ==========================
  // VOICE CALL SIGNALING (WebRTC)
  // ==========================

  socket.on(
    "call-user",
    ({ to, offer, fromName }) => {

      io.to(to).emit(
        "incoming-call",
        {

          from: socket.id,
          fromName: fromName,
          offer: offer

        }
      );

    }
  );

  socket.on(
    "call-answer",
    ({ to, answer }) => {

      io.to(to).emit(
        "call-answered",
        {

          from: socket.id,
          answer: answer

        }
      );

    }
  );

  socket.on(
    "ice-candidate",
    ({ to, candidate }) => {

      io.to(to).emit(
        "ice-candidate",
        {

          from: socket.id,
          candidate: candidate

        }
      );

    }
  );

  socket.on(
    "call-reject",
    ({ to }) => {

      io.to(to).emit(
        "call-rejected",
        { from: socket.id }
      );

    }
  );

  socket.on(
    "call-end",
    ({ to }) => {

      io.to(to).emit(
        "call-ended",
        { from: socket.id }
      );

    }
  );

  // ==========================
  // DISCONNECT
  // ==========================

  socket.on(
    "disconnect",
    () => {

      if(socket.username){

        onlineUsers--;

        if(onlineUsers < 0){

          onlineUsers = 0;

        }

        userMap.delete(socket.id);

        activeUsernames.delete(

          socket.username.trim().toLowerCase()

        );

        // UPDATE ONLINE

        io.emit(
          "online-users",
          onlineUsers
        );

        io.emit(
          "user-list",
          getUserList()
        );

        // let anyone in a call with this user know

        io.emit(
          "call-ended",
          { from: socket.id }
        );

        // LEAVE MESSAGE

        io.emit(
          "receive-message",
          {

            id: "sys-" + Date.now(),

            name: "System",

            color: "#ff4d6d",

            text:
            `${socket.username} left the chat 👋`,

            time: getTime()

          }
        );

        console.log(
          socket.username +
          " disconnected"
        );

      }

    }
  );

});

// ==========================
// TIME FUNCTION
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

// ==========================
// SERVER START
// ==========================

server.listen(PORT, () => {

  console.log(`
======================================
🚀 ChatWave Server Running
🌐 http://localhost:${PORT}
======================================
  `);

});
