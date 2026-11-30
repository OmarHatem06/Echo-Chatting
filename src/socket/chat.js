import { ConversationModel } from "../DB/Conversation.model.js";
import { GroupModel } from "../DB/Group.model.js";
import { GroupMessageModel } from "../DB/GroupMessages.model.js";
import { MessageModel } from "../DB/Message.model.js";
import { UserModel } from "../DB/User.model.js";

export const getpartner = async (otherId) => {
  const otherPartner = await UserModel.findById(otherId);
  if (!otherPartner) throw new Error("partner not found");
  return otherPartner;
};

export const findOrcreateConversation = async (userA, userB) => {
  const exist = await ConversationModel.findOne({
    participants: { $all: [userA, userB] },
  });
  if (exist) return exist;
  const conversation = await ConversationModel.create({
    participants: [userA, userB],
  });
  return conversation;
};

export const registerChat = async (io, socket) => {
  const user = socket.user;
  socket.join(`${user._id}`);
  socket.on("loadMessage", async (data, ack) => {
    try {
      const receiver = await getpartner(data.to);
      const conversation = await findOrcreateConversation(
        receiver._id,
        user._id,
      );
      socket.join(conversation._id.toString());
      const messages = await MessageModel.find({
        ConversationId: conversation._id,
      }).sort({ createdAt: 1 });
      ack({ success: true, messages });
    } catch (error) {
      ack({ message: error.message });
    }
  });
  socket.on("sendMessage", async (data, ack) => {
    try {
      const receiver = await getpartner(data.to);
      const conversation = await findOrcreateConversation(
        receiver._id,
        user._id,
      );
      const newMessage = await MessageModel.create({
        receiverId: receiver._id,
        senderId: user._id,
        content: data.content || "📷 Photo",
        imgURL: data.imgUrl || null,
        videoURL: data.videoURL || null,
        ConversationId: conversation._id,
      });

      await ConversationModel.updateOne(
        { _id: conversation._id },
        {
          lastMessage: newMessage.content,
          lastMessageAt: newMessage.createdAt,
          lastMessageBy: newMessage.senderId,
        },
      );
      socket.join(conversation._id.toString());
      const Messagepayload = {
        // Without the id the sender's optimistic row cannot be deleted and
        // the recipient cannot match it against the stored message.
        _id: newMessage._id,
        receiverId: receiver._id,
        senderId: user._id,
        content: newMessage.content,
        imgURL: newMessage.imgURL,
        videoURL: newMessage.videoURL,
        ConversationId: conversation._id,
        createdAt: newMessage.createdAt,
      };
      const Convopayload = {
        lastMessage: newMessage.content,
        participants: [user._id, receiver._id],
        receiverName: receiver.username,
        imgURL: newMessage.imgURL,
        videoURL: newMessage.videoURL,
        senderName: user.username,
      };
      io.to(conversation._id.toString()).emit("receiveMessage", {
        data: Messagepayload,
      });
      io.to(`${user._id}`).emit("receiveMessage", {
        data: Messagepayload,
      });
      io.to(`${receiver._id}`).emit("receiveMessage", { data: Messagepayload });
      io.to(`${receiver._id}`).emit("getconvo", {
        data: Convopayload,
      });
      io.to(user._id.toString()).emit("getconvo", {
        data: Convopayload,
      });
      ack({ success: true, data: Messagepayload });
    } catch (error) {
      ack({ success: false, data: error });
    }
  });
  socket.on("reactMsg", async (data, ack) => {
    try {
      const reactPayload = {
        messageId: data.messageId,
        react: data.react,
        ConversationId: data.ConversationId,
      };
      io.to(`${reactPayload.ConversationId}`).emit(
        "receiveReact",
        reactPayload,
      );
      ack({ success: true, data: reactPayload });
    } catch (error) {
      ack({ success: false, data: error });
    }
  });
  socket.on("SendAttachment", async (data, ack) => {
    try {
      const receiver = await getpartner(data.to);
      const conversation = await findOrcreateConversation(
        receiver._id,
        user._id,
      );

      const file = {
        url: data.url,
        name: data.name,
        mimetype: data.mimetype,
        size: data.size,
      };

      const preview = file.name ? `📄 ${file.name}` : "📎 Attachment";

      const saved = await MessageModel.create({
        senderId: user._id,
        receiverId: receiver._id,
        content: data.content || null,
        attachments: [file],
        ConversationId: conversation._id,
      });

      await ConversationModel.updateOne(
        { _id: conversation._id },
        {
          lastMessage: preview,
          lastMessageAt: saved.createdAt,
          lastMessageBy: saved.senderId,
        },
      );

      const payload = {
        _id: saved._id,
        senderId: user._id,
        receiverId: receiver._id,
        url: file.url,
        name: file.name,
        size: file.size,
        mimetype: file.mimetype,
        conversationId: conversation._id,
        content: saved.content,
        createdAt: saved.createdAt,
      };

      io.to(receiver._id.toString()).emit("receiveAttachment", payload);
      io.to(user._id.toString()).emit("receiveAttachment", payload);

      const convoPayload = {
        lastMessage: preview,
        participants: [user._id, receiver._id],
        receiverName: receiver.username,
        senderName: user.username,
      };
      io.to(receiver._id.toString()).emit("getconvo", { data: convoPayload });
      io.to(user._id.toString()).emit("getconvo", { data: convoPayload });

      ack({ success: true, data: payload });
    } catch (error) {
      ack({ success: false, data: error });
    }
  });
  socket.on("loadGroupMessages", async (data, ack) => {
    try {
      const groupId = data.groupId;
      socket.join(`${groupId}`);
      const messages = await GroupMessageModel.find({ groupId })
        .sort({
          createdAt: -1,
        })
        .populate("senderId", "username");
      io.to(`${user._id}`).emit("recieveloadedmsg", messages);
      ack({ success: true, data: messages });
    } catch (error) {
      ack({ success: false, data: error.message });
    }
  });
  socket.on("sendGroupmsg", async (data, ack) => {
    try {
      const messagePayload = {
        content:
          data.content == null && data.videoURL == null
            ? "📷 Photo"
            : data.content == null && data.imgURL == null
              ? "📷 video"
              : data.content,
        videoURL: data.videoURL || null,
        imgURL: data.imgURL || null,
        senderId: user._id,
        groupId: data.groupId,
      };
      const group = await GroupModel.findById(messagePayload.groupId);

      if (!group) throw new Error("group not found");
      socket.join(`${messagePayload.groupId}`);
      const newMessage = await GroupMessageModel.create({
        ...messagePayload,
      });
      await GroupModel.findByIdAndUpdate(
        { _id: group._id },
        {
          lastmessage: messagePayload.content,
          lastmessageBy: messagePayload.senderId,
          lastmessageAt: newMessage.createdAt,
        },
      );
      io.to(`${messagePayload.groupId}`).emit("recievegroupmsg", newMessage);
      group.Members.forEach((member) =>
        io.to(`${member}`).emit("recievegroupmessage", newMessage),
      );
      ack({ success: true, data: newMessage });
    } catch (error) {
      ack({ success: false, data: error.message });
    }
  });
  socket.on("reactGroupMsg", async (data, ack) => {
    try {
      const reactPayload = {
        messageId: data.messageId,
        react: data.react,
        groupId: data.ConversationId,
      };
      io.to(`${reactPayload.groupId}`).emit("receiveReact", reactPayload);
      ack({ success: true, data: reactPayload });
    } catch (error) {
      ack({ success: false, data: error });
    }
  });
  socket.on("leaveGroup", async (data, ack) => {
    try {
      const group = await GroupModel.findById(data.groupId);
      if (!group) throw new Error("group not found");
      const userIn = await GroupModel.findOne({
        _id: data.groupId,
        Members: { $in: user._id },
      });
      if (!userIn) throw new Error("user not in this group");
      await group.updateOne({
        $pull: { Members: user._id },
      });
      io.to(`${data.groupId}`).emit("userLeftGroup", {
        userId: user._id,
        groupId: data.groupId,
        usrername: user.username,
      });
      ack({ success: true, message: "you left this group successfully" });
    } catch (error) {
      ack({ success: false, message: error.message });
    }
  });
  socket.on("kickUser", async (data, ack) => {
    try {
      const userExist = await UserModel.findById(data.userId);
      if (!userExist) throw new Error("user does not exist");
      const group = await GroupModel.findById(data.groupId);
      if (!group) throw new Error("group not found");
      if (String(group.CreatedBy) != String(user._id))
        throw new Error("you are not authorized to do this action");
      if (
        !group.Members.some(
          (member) => String(member) === String(data.userId),
        )
      )
        throw new Error("user not found in the group");

      await group.updateOne({ $pull: { Members: data.userId } });
      const payload = {
        userId: userExist._id,
        groupId: group._id,
        usrername: userExist.username,
      };
      // The group room keeps open chats in sync; the personal room makes sure
      // the kicked user is notified even when that group is not open.
      // Socket.IO dedupes the union, so a user in both rooms gets one event.
      io.to(`${group._id}`).to(`${userExist._id}`).emit("kickMember", payload);
      ack({
        success: true,
        message: `${userExist.username} is kicked successfully`,
      });
    } catch (error) {
      ack({ success: false, message: error.message });
    }
  });
  socket.on("deleteMessage", async (data, ack) => {
    try {
      const message = await MessageModel.findById(data.messageId);
      if (!message) throw new Error("message not found");
      if (String(message.senderId) != String(user._id))
        throw new Error("you are not authorized to delete this message");
      await MessageModel.findByIdAndDelete(message._id);
      io.to(`${message.ConversationId}`).emit("deletedmessage", {
        messageId: message._id,
        ConversationId: message.ConversationId,
        deletedBy: user._id,
      });
      ack({ success: true, data: "message is deleted successfully" });
    } catch (error) {
      ack({ success: false, message: error.message });
    }
  });
  socket.on("deleteGroupMessage", async (data, ack) => {
    try {
      const message = await GroupMessageModel.findById(data.messageId);
      if (!message) throw new Error("message not found");
      if (String(message.senderId) != String(user._id))
        throw new Error("you are not authorized to delete this message");
      await GroupMessageModel.findByIdAndDelete(message._id);
      io.to(`${message.groupId}`).emit("messageIsdeleted", {
        messageId: message._id,
        groupId: message.groupId,
        deletedBy: user._id,
      });
      ack({
        success: true,
        message: `message is deleted successfully`,
      });
    } catch (error) {
      ack({ success: false, message: error.message });
    }
  });
  socket.on("AddMember", async (data, ack) => {
    try {
      const member = await UserModel.findById(data.memberId);
      if (!member) throw new Error("user does not exist");
      const group = await GroupModel.findOne({
        _id: data.GroupId,
        Members: { $in: user._id },
      });
      if (!group) throw new Error("You Are not Authorized");
      const alreadyIn = await GroupModel.findOne({
        _id: data.GroupId,
        Members: { $in: data.memberId },
      });
      if (alreadyIn) throw new Error("User Already in the group");
      await group.updateOne({
        $push: { Members: member._id },
      });

      // Existing members update their open chat; the new member gets the
      // group pushed into their sidebar immediately.
      io.to(`${group._id}`).emit("groupMemberAdded", {
        groupId: String(group._id),
        userId: String(member._id),
        username: member.username,
      });
      io.to(`${member._id}`).emit("groupAdded", {
        groupId: String(group._id),
        username: group.GroupName,
      });
      ack({
        success: true,
        message: `${member.username} is added successfully`,
      });
    } catch (error) {
      ack({ success: false, message: error.message });
    }
  });
};
