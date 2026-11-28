import mongoose, { Schema } from "mongoose";

const GroubMessageSchema = new Schema(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    content: {
      type: String || null,
    },
    videoURL: {
      type: String || null,
    },
    imgURL: {
      type: String || null,
    },
    attachments: [{ type: String }],
    react: [
      {
        reactedBy: Schema.Types.ObjectId,
        emoji: { type: String, enum: ["LOVE", "ANGRY", "LIKE", "HAHA"] },
      },
    ],
    groupId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true },
);

export const GroupMessageModel = mongoose.model(
  "groupMessages",
  GroubMessageSchema,
);
