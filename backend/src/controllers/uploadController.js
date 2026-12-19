
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const Upload = require("../models/Upload");
const Service = require("../models/Service");

// Upload and attach service images
const uploadServiceImages = async (req, res, next) => {
  const uploadedFiles = req.files || [];
  const savedUploads = [];

  try {
    const { serviceId } = req.params;

    if (!uploadedFiles.length) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or access denied.",
      });
    }

    if (service.images.length + uploadedFiles.length > 5) {
      return res.status(400).json({
        success: false,
        message: "A service can have a maximum of 5 images.",
      });
    }

    for (const file of uploadedFiles) {
      const upload = await Upload.create({
        provider: req.provider._id,
        service: service._id,
        fileName: file.filename,
        filePath: `/uploads/services/${file.filename}`,
        fileType: file.mimetype,
        fileSize: file.size,
      });

      savedUploads.push(upload);
    }

    const newImages = savedUploads.map((upload, index) => ({
      imageUrl: upload.filePath,
      isMain:
        service.images.length === 0 && index === 0,
    }));

    service.images.push(...newImages);

    await service.save();

    return res.status(201).json({
      success: true,
      message: "Service images uploaded and attached successfully.",
      totalImages: service.images.length,
      images: service.images,
    });
  } catch (error) {
    await Upload.deleteMany({
      _id: { $in: savedUploads.map((upload) => upload._id) },
    });

    uploadedFiles.forEach((file) => {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    });

    next(error);
  }
};

// Delete a service image
const deleteServiceImage = async (req, res, next) => {
  try {
    const { serviceId, imageId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(serviceId) ||
      !mongoose.Types.ObjectId.isValid(imageId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service or image ID.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or access denied.",
      });
    }

    const image = service.images.id(imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found in this service.",
      });
    }

    const imageUrl = image.imageUrl;
    const wasMainImage = image.isMain;

    const upload = await Upload.findOne({
      provider: req.provider._id,
      service: service._id,
      filePath: imageUrl,
      isDeleted: false,
    });

    if (!upload) {
      return res.status(404).json({
        success: false,
        message: "Uploaded image record not found.",
      });
    }

    // Remove image from service
    image.deleteOne();

    // Assign another image as main if necessary
    if (wasMainImage && service.images.length > 0) {
      service.images.forEach((item, index) => {
        item.isMain = index === 0;
      });
    }

    await service.save();

    // Delete upload record
    await Upload.deleteOne({
      _id: upload._id,
    });

    // Delete physical image file
    const imagePath = path.join(
      __dirname,
      "../../uploads/services",
      path.basename(imageUrl)
    );

    try {
      await fs.promises.unlink(imagePath);
    } catch (fileError) {
      if (fileError.code !== "ENOENT") {
        console.error(
          "Image file deletion failed:",
          fileError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Service image deleted successfully.",
      totalImages: service.images.length,
      images: service.images,
    });
  } catch (error) {
    next(error);
  }
};

// Get images belonging to a service
const getServiceImages = async (req, res, next) => {
  try {
    const { serviceId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    }).select("serviceName images");

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service images retrieved successfully.",
      serviceId: service._id,
      serviceName: service.serviceName,
      totalImages: service.images.length,
      images: service.images,
    });
  } catch (error) {
    next(error);
  }
};
// Change the main service image
const setMainServiceImage = async (req, res, next) => {
  try {
    const { serviceId, imageId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(serviceId) ||
      !mongoose.Types.ObjectId.isValid(imageId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service or image ID.",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      provider: req.provider._id,
      isDeleted: false,
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found or access denied.",
      });
    }

    const selectedImage = service.images.id(imageId);

    if (!selectedImage) {
      return res.status(404).json({
        success: false,
        message: "Image not found in this service.",
      });
    }

    // Set the selected image as main
    service.images.forEach((image) => {
      image.isMain = image._id.equals(selectedImage._id);
    });

    await service.save();

    return res.status(200).json({
      success: true,
      message: "Main service image updated successfully.",
      totalImages: service.images.length,
      images: service.images,
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  uploadServiceImages,
  deleteServiceImage,
   getServiceImages,
     setMainServiceImage,
};
