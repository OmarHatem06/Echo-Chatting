import mongoose from "mongoose";

export const ConnectDB = async () => {
  try {
    await mongoose.connect(
      "mongodb+srv://omarhatem:981975@cluster0.lmtm0cy.mongodb.net/chatting_App",
      {
        serverSelectionTimeoutMS: 5000,
      },
      console.log("DB is connected successfully"),
    );
  } catch (error) {
    console.log("error happened", error);
  }
};
