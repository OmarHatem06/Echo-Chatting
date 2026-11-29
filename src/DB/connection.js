import mongoose from "mongoose";
import { DB_URL } from "../Config/Config.service.js";

export const ConnectDB = async () => {
  try {
    await mongoose.connect(
      DB_URL,
      {
        serverSelectionTimeoutMS: 5000,
      },
      console.log("DB is connected successfully"),
    );
  } catch (error) {
    console.log("error happened", error);
  }
};
