import mongoose, { Schema } from "mongoose";

export const UserSchema = new Schema(
  {
    username: {
      type: String,
      unique: true,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: [6, "minimum is 6"],
      maxlength: [30, "maximum is 30"],
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
    },
    /* isConfirmed: {
      type: Boolean,
      default: false,
    },*/
    //ConfirmOTP: {
    //type: String,
    //required: true,
    //},
    ConfirmedAt: {
      type: Date,
    },
    ProfilePic: {
      type: String,
    },
  },
  { timestamps: true },
);

export const UserModel = mongoose.model("User", UserSchema);
