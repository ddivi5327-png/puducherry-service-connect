
const requireCompleteProfile = (req, res, next) => {
  try {
    const provider = req.provider;

    if (!provider) {
      return res.status(401).json({
        success: false,
        message: "Please login to continue.",
      });
    }

    const missingFields = [];

    if (!provider.name || !provider.name.trim()) {
      missingFields.push("name");
    }

    if (!provider.description || !provider.description.trim()) {
      missingFields.push("description");
    }

    if (
      provider.experience === undefined ||
      provider.experience === null ||
      provider.experience < 0
    ) {
      missingFields.push("experience");
    }

    if (!provider.workingDays || provider.workingDays.length === 0) {
      missingFields.push("workingDays");
    }

    if (
      !provider.workingHours ||
      !provider.workingHours.start ||
      !provider.workingHours.end
    ) {
      missingFields.push("workingHours");
    }

    if (
      !["Available", "Busy", "Unavailable"].includes(
        provider.availabilityStatus
      )
    ) {
      missingFields.push("availabilityStatus");
    }

    if (missingFields.length > 0) {
      return res.status(403).json({
        success: false,
        message: "Please complete your provider profile before continuing.",
        missingFields,
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { requireCompleteProfile };
