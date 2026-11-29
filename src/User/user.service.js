import { ConversationModel } from "../DB/Conversation.model.js";
import { GroupModel } from "../DB/Group.model.js";
import { GroupMessageModel } from "../DB/GroupMessages.model.js";
import { MessageModel } from "../DB/Message.model.js";
import { UserModel } from "../DB/User.model.js";
import { uploadFile } from "../utils/multer/cloudinary.js";

export const getConvo = async (req, res) => {
  const conversation = await ConversationModel.find({
    participants: { $in: [req.user._id] },
    lastMessage: { $exists: true },
  })
    .sort({ createdAt: -1 })
    .populate("participants", "username email ProfilePic");
  if (conversation.length == 0) throw new Error("no Conversations yet");

  return res.status(201).json({ data: conversation });
};

export const Search = async (req, res) => {
  const { username } = req.query;

  const users = await UserModel.find({
    username: { $regex: username, $options: "i" },
  });
  if (users.length == 0) throw new Error("user not found");

  return res.status(200).json({ users });
};

export const uploadimg = async (req, res) => {
  const message = req.body.body || null;
  const uploads = await Promise.all(
    (req.files || []).map(async (file) => {
      const result = await uploadFile(file);
      return result.secure_url;
    }),
  );

  return res.status(200).json({
    data: { uploads, message },
  });
};
export const ReactToggle = async (req, res) => {
  const { messageId } = req.params;
  const { react } = req.body;
  const findmsg = await MessageModel.findById(messageId);
  if (!findmsg) throw new Error("message not found");
  if (findmsg.react === react) {
    findmsg.react = null;
    findmsg.save();
    return res.status(200).json({ data: findmsg });
  }
  findmsg.react = react;
  findmsg.save();
  return res.status(200).json({ data: findmsg });
};

export const uploadAttachment = async (req, res) => {
  const filePayload = await Promise.all(
    (req.files || []).map(async (file) => {
      const result = await uploadFile(file);

      return {
        name: file.originalname,
        size: file.size,
        type: file.mimetype,
        url: result.secure_url,
      };
    }),
  );
  return res.status(200).json({ data: filePayload });
};
export const CreateGroup = async (req, res) => {
  const { GroupName } = req.body;
  const group = await GroupModel.create({
    GroupName,
    CreatedBy: req.user._id,
    Members: req.user._id,
  });

  return res.status(200).json({ data: group });
};
export const Addmember = async (req, res) => {
  const { GroupId } = req.params;
  const { MemberId } = req.body;
  const Authorized = await GroupModel.findOne({
    _id: GroupId,
    Members: { $in: req.user._id },
  });
  if (!Authorized) throw new Error("You Are not Authorized");
  const alreadyIn = await GroupModel.findOne({ Members: { $in: MemberId } });
  if (alreadyIn) throw new Error("User Already in the group");
  const AddMember = await GroupModel.updateOne(
    { _id: GroupId },
    {
      $push: { Members: MemberId },
    },
  );
  return res.status(201).json({ message: "user Added Successfully" });
};

export const GetGroup = async (req, res) => {
  const groups = await GroupModel.find({
    Members: { $in: req.user._id },
  });
  return res.status(200).json({ data: groups });
};
export const groupReactToggle = async (req, res) => {
  const { messageId } = req.params;
  const { react } = req.body;
  const findmsg = await GroupMessageModel.findById(messageId);
  if (!findmsg) {
    return res.status(404).json({ message: "message not found" });
  }

  const userId = req.user._id;
  const mine = findmsg.react.filter(
    (entry) => String(entry.reactedBy) === String(userId),
  );
  const alreadySame = mine.some((entry) => entry.emoji === react);

  if (mine.length && alreadySame) {
    await GroupMessageModel.updateOne(
      { _id: messageId },
      { $pull: { react: { reactedBy: userId } } },
    );
  }
  if (!alreadySame) {
    await GroupMessageModel.updateOne(
      { _id: messageId },
      { $push: { react: { reactedBy: userId, emoji: react } } },
    );
  }

  const updatedmessage = await GroupMessageModel.findById(messageId);
  return res.status(200).json({ data: updatedmessage });
};
export const uploadPic = async (req, res) => {
  const result = await uploadFile(req.file);
  const upload = await UserModel.findOneAndUpdate(
    { _id: req.user._id },
    {
      $set: { ProfilePic: result.secure_url },
    },
    { returnDocument: "after" },
  );
  return res
    .status(201)
    .json({ message: "uploaded successfully", data: { upload } });
};

export const getMyProfile = async (req, res) => {
  const user = await UserModel.findById(req.user._id).select(
    "-password -ConfirmOTP",
  );
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.status(200).json({ data: user });
};

export const updateMyProfile = async (req, res) => {
  const { username, email, phoneNumber } = req.body;
  const user = await UserModel.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  const updatedUser = await UserModel.findByIdAndUpdate(
    req.user._id,
    { $set: { username, email, phoneNumber } },
    { returnDocument: "after" },
  ).select("-password -ConfirmOTP");
  return res.status(200).json({ data: updatedUser });
};

export const updateGroup = async (req, res) => {
  const { GroupId } = req.params;
  const { GroupName } = req.body;
  const group = await GroupModel.findOneAndUpdate(
    { _id: GroupId, Members: { $in: req.user._id } },
    { $set: { GroupName } },
  );
  if (!group) {
    return res
      .status(404)
      .json({ message: "Group not found or you are not a member" });
  }
  return res.status(200).json({ data: group });
};

export const uploadGroupPic = async (req, res) => {
  const { GroupId } = req.params;
  const result = await uploadFile(req.file);
  const group = await GroupModel.findOneAndUpdate(
    { _id: GroupId, Members: { $in: req.user._id } },
    { $set: { GroupPic: result.secure_url } },
    { returnDocument: "after" },
  );
  if (!group) {
    return res
      .status(404)
      .json({ message: "Group not found or you are not a member" });
  }
  return res.status(200).json({ data: group });
};

export const LeavGroup = async (req, res) => {
  const { GroupId } = req.params;
  const group = await GroupModel.findById(GroupId);
  if (!group) throw new Error("group not found");
  const userIn = await GroupModel.findOne({
    _id: GroupId,
    Members: { $in: req.user._id },
  });
  if (!userIn) throw new Error("user not in this group");
  await GroupModel.updateOne(
    { _id: GroupId },
    {
      $pull: { Members: req.user._id },
    },
  );
  return res.status(201).json({ message: "you left this group successfully" });
};

export const Kick = async (req, res) => {
  const { GroupId } = req.params;
  const { userId } = req.body;
  const userExist = await UserModel.findById(userId);
  if (!userExist) throw new Error("user does not exist");
  const Group = await GroupModel.findOne({
    _id: GroupId,
  });
  if (String(Group.CreatedBy) != String(req.user._id))
    throw new Error("you are not authorized to do this action");
  if (!Group.Members.find((user) => user == userId))
    throw new Error("user not found in the group");

  await Group.updateOne({ $pull: { Members: userId } });

  return res.status(201).json({ message: "user is kicked successfully" });
};

export const deletemsg = async (req, res) => {
  const { messageId } = req.params;
  const message = await MessageModel.findById(messageId);
  if (!message) throw new Error("message not found");
  if (String(message.senderId) != String(req.user._id))
    throw new Error("you are not authorized to delete this message");
  await MessageModel.findByIdAndDelete(messageId);
  return res.status(200).json({ message: "message deleted successfully" });
};

export const deleteGroupMsg = async (req, res) => {
  const { messageId } = req.params;
  const message = await GroupMessageModel.findById(messageId);
  if (!message) throw new Error("message not found");
  if (String(message.senderId) != String(req.user._id))
    throw new Error("you are not authorized to delete this message");
  await GroupMessageModel.findByIdAndDelete(messageId);
  return res.status(200).json({ message: "message deleted successfully" });
};
