import mongoose, { Schema } from "mongoose";

const GroupSchema = new Schema(
  {
    CreatedBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    GroupName: { type: String, required: true },
    Members: { type: [Schema.Types.ObjectId] },
    GroupPic: { type: String },
    lastmessage: { type: String },
    lastmessageBy: { type: String },
    lastmessageAt: { type: Date },
  },
  { timestamps: true },
);

export const GroupModel = mongoose.model("Groups", GroupSchema);
