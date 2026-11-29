import Router from "express";
const router = Router();
export default router;
import * as UserService from "./user.service.js";
import { Authentication } from "../Middleware/Authentication.Middleware.js";
import { fileValidator, localfileUpload } from "../utils/multer/multer.js";
router.use(Authentication);
router.get("/conversations", UserService.getConvo);
router.get("/search", UserService.Search);
router.post(
  "/uploadimg",
  localfileUpload({
    Validation: [
      ...fileValidator.image,
      ...fileValidator.documents,
      ...fileValidator.video,
    ],
  }).array("uploads"),
  UserService.uploadimg,
);

router.post(
  "/uploadAttachment",
  localfileUpload({
    Validation: [...fileValidator.documents],
  }).array("attachments"),
  UserService.uploadAttachment,
);
router.post("/create/group", UserService.CreateGroup);

router.get("/get/group", UserService.GetGroup);

router.post(
  "/upload/profilpic",
  localfileUpload({ Validation: [...fileValidator.image] }).single("upload"),
  UserService.uploadPic,
);
router.get("/get/myprofile", UserService.getMyProfile);
router.patch("/update/myprofile", UserService.updateMyProfile);
router.post("/add/:GroupId", UserService.Addmember);
router.patch("/update/group/:GroupId", UserService.updateGroup);
router.post("/react/groupmsg/:messageId", UserService.groupReactToggle);
router.post("/reactmsg/:messageId", UserService.ReactToggle);
router.patch(
  "/update/groupPic/:GroupId",
  localfileUpload({ Validation: [...fileValidator.image] }).single("upload"),
  UserService.uploadGroupPic,
);

router.post("/leave/group/:GroupId", UserService.LeavGroup);
router.post("/kick/:GroupId", UserService.Kick);
router.delete("/delete/message/:messageId", UserService.deletemsg);
router.delete("/delete/groupmessage/:messageId", UserService.deleteGroupMsg);
