const express = require("express");
const cors = require("cors");
const http = require("http");

const app = express();

app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const {Server} = require("socket.io");
const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:3000",
            "https://project-m-three.vercel.app",
            "https://scratch-cuddle-submarine.ngrok-free.dev",
        ], // Allow requests from this origin and my frontend port = 3000
        methods: ["GET", "POST"], // Allow these HTTP methods
    },
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join_room", async ({room}, callback) => {
        await socket.join(room);

        console.log(`${socket.id} joined room ${room}`);

        callback?.({success: true});
    });

    socket.on("leave_room", async ({room}) => {
        await socket.leave(room);
        console.log(`${socket.id} left room ${room}`);
    });

    socket.on("send_message", (data) => {
        const {
            senderId,
            ciphertext,
            nonce,
            encryptedMessageKeys,
            senderNickname,
            senderGender,
            room,
        } = data;

        socket.to(room).emit("receive_message", {
            senderId,
            ciphertext,
            nonce,
            encryptedMessageKeys,
            senderNickname,
            senderGender,
        });
    });
});

module.exports = server;
