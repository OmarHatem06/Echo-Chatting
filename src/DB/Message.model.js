import mongoose, { Schema, Types } from "mongoose";

export const MessageSchema = new Schema(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    content: {
      type: String,
    },
    imgURL: {
      type: [String],
    },
    videoURL: {
      type: [String],
    },
    react: {
      type: String,
      enum: ["LOVE", "ANGRY", "LIKE", "HAHA"],
      default: null,
    },
    attachments: [
      { url: String, name: String, mimetype: String, size: Number },
    ],

    ConversationId: {
      type: Schema.Types.ObjectId,
    },
  },
  { timestamps: true },
);

export const MessageModel = mongoose.model("Message", MessageSchema);
