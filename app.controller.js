import { AuthRouter, UserRouter } from "./src/index.js";
import { ConnectDB } from "./src/DB/connection.js";
import { GlobalErrorHandler } from "./src/utils/errorHandling.js";
import cors from "cors";
export const bootstrap = async (app, express) => {
  app.use(express.json());
  app.use(
    cors({
      origin: "https://echo-front-psi.vercel.app/",
      credentials: true,
    }),
  );
  await ConnectDB();

  app.use("/auth", AuthRouter);
  app.use("/user", UserRouter);
  app.use(GlobalErrorHandler);
};
