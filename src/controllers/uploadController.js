import streamifier from "streamifier";

import { cloudinary } from "../config/cloudinary.js";

const folderByKind = {
  screenshot: "work-log/screenshots",
  document: "work-log/documents",
  feedback: "work-log/feedback",
};

export const uploadAttachment = async (request, response, next) => {
  try {
    const file = request.file;
    const kind = request.body.kind || "document";

    if (!file) {
      response.status(400).json({ message: "File is required" });
      return;
    }

    const folder = folderByKind[kind] || folderByKind.document;

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "auto",
        },
        (error, uploadResult) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(uploadResult);
        },
      );

      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });

    response.status(201).json({
      attachment: {
        publicId: result.public_id,
        url: result.secure_url,
        originalName: file.originalname,
        uploadedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};
