import { Server, Socket } from "socket.io";
import { decodeToken } from "../Middleware/Authentication.Middleware.js";
import { registerChat } from "./chat.js";
import {
  addConnection,
  removeConnection,
  getOnlineUsersIds
} from "./connected.users.js";

export const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: "*",
  });

  io.use(async (socket, next) => {
    try {
      const authorization = socket.handshake.headers.authorization;
      const user = await decodeToken(authorization);
      socket.user = user;
      return next();
    } catch (error) {
      console.log(error);
      return next(error);
    }
  });

  io.on("connection", (socket) => {
    const user = socket.user;
    console.log(`logged in : ${user.username} with id : ${user._id} `);
    const isFirst = addConnection(user._id, socket.id);
    if (isFirst) {
      io.emit("userOnline", { userId: user._id, Online: true });
    }

    // Give the newly connected client the current online list so it can show
    // the correct state for people who connected before it did.
    socket.emit("onlineUsers", { userIds: getOnlineUsersIds() });

    registerChat(io, socket);
    socket.on("disconnect", () => {
      const isLast = removeConnection(user._id, socket.id);

      console.log(`logged out : ${user.username} with id : ${user._id} `);
      if (isLast) {
        io.emit("userOffline", { userId: user._id, Online: false });
      }
    });
  });
  return io;
};
