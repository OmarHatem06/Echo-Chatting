import express from "express";
import { bootstrap } from "./app.controller.js";
import { PORT } from "./src/Config/Config.service.js";
import { initializeSocket } from "./src/socket/socket.js";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
console.log(__dirname + "/uploads");
app.use("/uploads", express.static(__dirname + "/uploads"));
const port = PORT || 3000;
await bootstrap(app, express);
app.get("/", (req, res) => res.send("Hello World!"));
// Render scans the container for a port. Binding explicitly to 0.0.0.0
// avoids environments where an unspecified host resolves to IPv6 only.
export const httpServer = app.listen(port, "0.0.0.0", () =>
  console.log(`Example app listening on port ${port}!`),
);
initializeSocket(httpServer);
