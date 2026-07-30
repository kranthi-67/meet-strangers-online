const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

let waitingUser = null;
let onlineUsers = 0;

io.on("connection", (socket) => {

    onlineUsers++;
    io.emit("onlineCount", onlineUsers);

    console.log("Connected:", socket.id);

    // =====================
    // JOIN CHAT
    // =====================

    socket.on("joinChat", (userData) => {

        socket.userData = userData;

        console.log(userData.name + " wants to chat.");

        // Nobody waiting
        if (waitingUser == null) {

            waitingUser = socket;

            socket.emit("waiting");

            console.log(userData.name + " is waiting.");

            return;
        }

        // Don't match with yourself
        if (waitingUser.id === socket.id) return;

        // Create room
        const room = "room_" + waitingUser.id + "_" + socket.id;

        waitingUser.join(room);
        socket.join(room);

        waitingUser.room = room;
        socket.room = room;

        waitingUser.emit("matched", {
            partner: socket.userData
        });

        socket.emit("matched", {
            partner: waitingUser.userData
        });

        console.log(
            waitingUser.userData.name +
            " matched with " +
            socket.userData.name
        );

        waitingUser = null;

    });

    // =====================
    // SEND MESSAGE
    // =====================

    socket.on("sendMessage", (message) => {

        if (!socket.room) return;

        socket.to(socket.room).emit("receiveMessage", {
            sender: socket.userData.name,
            message: message
        });

    });

    // =====================
    // NEXT STRANGER
    // =====================

    socket.on("nextStranger", () => {

        if (socket.room) {

            socket.to(socket.room).emit("partnerLeft");

            socket.leave(socket.room);

            socket.room = null;

        }

        if (waitingUser == null) {

            waitingUser = socket;

            socket.emit("waiting");

            return;

        }

        if (waitingUser.id === socket.id) return;

        const room = "room_" + waitingUser.id + "_" + socket.id;

        waitingUser.join(room);
        socket.join(room);

        waitingUser.room = room;
        socket.room = room;

        waitingUser.emit("matched", {
            partner: socket.userData
        });

        socket.emit("matched", {
            partner: waitingUser.userData
        });

        waitingUser = null;

    });

    // =====================
    // DISCONNECT
    // =====================

    socket.on("disconnect", () => {

        onlineUsers--;

        io.emit("onlineCount", onlineUsers);

        if (waitingUser === socket) {

            waitingUser = null;

        }

        if (socket.room) {

            socket.to(socket.room).emit("partnerLeft");

        }

        console.log("Disconnected:", socket.id);

    });

});

server.listen(3000, "0.0.0.0", () => {

    console.log("==================================");
    console.log(" Meet Strangers Online is running ");
    console.log(" http://localhost:3000");
    console.log("==================================");

});
