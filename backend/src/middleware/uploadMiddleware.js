
// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// // Image storage folder
// const uploadDirectory = path.join(
//   __dirname,
//   "../../uploads/services"
// );

// // Create folder automatically if it does not exist
// if (!fs.existsSync(uploadDirectory)) {
//   fs.mkdirSync(uploadDirectory, { recursive: true });
// }

// // Configure image storage
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadDirectory);
//   },

//   filename: (req, file, cb) => {
//     const uniqueName =
//       `${Date.now()}-${Math.round(Math.random() * 1e9)}` +
//       path.extname(file.originalname).toLowerCase();

//     cb(null, uniqueName);
//   },
// });

// // Allow only JPG, JPEG, PNG and WebP
// const fileFilter = (req, file, cb) => {
//   const allowedTypes = [
//     "image/jpeg",
//     "image/png",
//     "image/webp",
//   ];

//   if (allowedTypes.includes(file.mimetype)) {
//     cb(null, true);
//   } else {
//     cb(
//       new Error("Only JPG, JPEG, PNG and WebP images are allowed.")
//     );
//   }
// };

// // Configure Multer
// const uploadServiceImages = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: 5 * 1024 * 1024,
//     files: 5,
//   },
// }).array("images", 5);

// module.exports = {
//   uploadServiceImages,
// };









const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Image storage folder
const uploadDirectory = path.join(
  __dirname,
  "../../uploads/services"
);

// Create folder automatically if it does not exist
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure image storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      `${Date.now()}-${crypto.randomBytes(6).toString("hex")}` +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  },
});

// Allowed MIME types
const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Check declared MIME type
const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error(
      "Only JPG, JPEG, PNG and WebP images are allowed."
    );
    error.statusCode = 400;
    cb(error);
  }
};

// Validate actual image file signature
const validateImageSignature = async (file) => {
  const handle = await fs.promises.open(file.path, "r");

  try {
    const buffer = Buffer.alloc(12);

    const { bytesRead } = await handle.read(
      buffer,
      0,
      12,
      0
    );

    const signature = buffer.subarray(0, bytesRead);

    // JPEG signature
    const isJPEG =
      signature.length >= 3 &&
      signature[0] === 0xff &&
      signature[1] === 0xd8 &&
      signature[2] === 0xff;

    // PNG signature
    const isPNG =
      signature.length >= 8 &&
      signature.subarray(0, 8).equals(
        Buffer.from([
          0x89, 0x50, 0x4e, 0x47,
          0x0d, 0x0a, 0x1a, 0x0a,
        ])
      );

    // WebP signature
    const isWebP =
      signature.length >= 12 &&
      signature.toString("ascii", 0, 4) === "RIFF" &&
      signature.toString("ascii", 8, 12) === "WEBP";

    // Actual signature must match declared MIME type
    if (
      (file.mimetype === "image/jpeg" && isJPEG) ||
      (file.mimetype === "image/png" && isPNG) ||
      (file.mimetype === "image/webp" && isWebP)
    ) {
      return true;
    }

    return false;
  } finally {
    await handle.close();
  }
};

// Multer configuration
const multerUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
}).array("images", 5);

// Remove uploaded files if validation fails
const removeUploadedFiles = async (files = []) => {
  await Promise.all(
    files.map(async (file) => {
      try {
        await fs.promises.unlink(file.path);
      } catch (error) {
        if (error.code !== "ENOENT") {
          console.error(
            "Failed to remove invalid upload:",
            error.message
          );
        }
      }
    })
  );
};

// Upload middleware with actual file validation
const uploadServiceImages = (req, res, next) => {
  multerUpload(req, res, async (error) => {
    if (error) {
      const statusCode = 400;

      let message = error.message;

      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          message = "Each image must be smaller than 5 MB.";
        } else if (
          error.code === "LIMIT_FILE_COUNT" ||
          error.code === "LIMIT_UNEXPECTED_FILE"
        ) {
          message = "A maximum of 5 images can be uploaded.";
        }
      }

      await removeUploadedFiles(req.files || []);

      error.statusCode = statusCode;
      error.message = message;

      return next(error);
    }

    try {
      const files = req.files || [];

      for (const file of files) {
        const isValid = await validateImageSignature(file);

        if (!isValid) {
          await removeUploadedFiles(files);

          const validationError = new Error(
            "Invalid image file. Upload a genuine JPG, PNG or WebP image."
          );

          validationError.statusCode = 400;

          return next(validationError);
        }
      }

      next();
    } catch (validationError) {
      await removeUploadedFiles(req.files || []);

      validationError.statusCode = 400;
      next(validationError);
    }
  });
};

module.exports = {
  uploadServiceImages,
};
