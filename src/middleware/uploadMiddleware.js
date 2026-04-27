import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (_request, file, callback) => {
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
    return;
  }

  callback(new Error("Unsupported file type"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});
