import mongoose, { Schema, Types } from "mongoose";

export const MessageSchema = new Schema(
  {
    participants: {
      type: [Schema.Types.ObjectId],
      required: true,
      ref: "User",
    },

    lastMessage: {
      type: String,
      ref: "Message",
    },
    lastMessageBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    lastMessageAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

export const ConversationModel = mongoose.model("Conversation", MessageSchema);
