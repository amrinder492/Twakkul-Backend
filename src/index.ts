import app from "./app.js";
import connectDB from "./config/connection.js";
import { CORS_ORIGIN, PORT } from "./constants.js"
import { ErrorType } from "./types.js";
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { setupSocket } from "./socket.js";
import dotenv from 'dotenv';
dotenv.config();


const Port: string | number = PORT || 7000;
// console.log("Trying to load app from:", __dirname + '/app');

// Create HTTP server using Express app
const server = http.createServer(app);

// Create socket.io server
const io = new SocketIOServer(server, {
    cors: {
        origin: [CORS_ORIGIN as string || '*'],
        credentials: true
    }
});

setupSocket(io);

(connectDB)()
    .then(() => {
        server.listen(Port, () => {
            console.log(`Server is running at port http://localhost:${Port}`);
        });
    })
    .catch((error: ErrorType) => {
        console.log('MongoDB Db connection failed', error);
    });