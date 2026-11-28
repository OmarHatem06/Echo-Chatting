import multer from "multer";
export const fileValidator = {
  image: ["image/png", "image/jpg", "image/gif", "image/jpeg", "image/webp"],
  video: ["video/mp4", "video/jpeg", "video/mpeg", "video/mj2"],
  audio: ["audio/mp3", "audio/aac", "audio/3gpp2"],
  documents: ["application/pdf"],
};
export const localfileUpload = ({ Validation = [] }) => {
  // Keep files in memory until they reach Cloudinary — no local disk copies.
  const storage = multer.memoryStorage();
  const fileFilter = (req, file, callback) => {
    if (Validation.includes(file.mimetype)) callback(null, true);
    else {
      callback(new Error("invalid file type"), false);
    }
  };
  return multer({
    fileFilter,
    storage,
    defParamCharset: "utf8",
    limits: { fileSize: 100 * 1024 * 1024 }
  });
};
