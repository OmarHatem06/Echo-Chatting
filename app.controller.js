import { AuthRouter, UserRouter } from "./src/index.js";
import { ConnectDB } from "./src/DB/connection.js";
import { GlobalErrorHandler } from "./src/utils/errorHandling.js";
import cors from "cors";
export const bootstrap = async (app, express) => {
  app.use(express.json());
  // Reflect the requesting origin so the API works from localhost and from
  // whichever host serves the frontend (Vercel, Render, etc.).
  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  );
  await ConnectDB();

  app.use("/auth", AuthRouter);
  app.use("/user", UserRouter);
  app.use(GlobalErrorHandler);
};
