
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function ProviderAddService() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    serviceName: "",
    category: "",
    description: "",
    pricingDetails: "",
    price: "",
    coverageType: "All Puducherry",
    serviceAreas: [],
  });

  const [images, setImages] = useState([]);

  useEffect(() => {
    if (!token) {
      navigate("/provider/login");
      return;
    }

    loadFormData();
  }, []);

  async function loadFormData() {
    try {
      setLoadingData(true);
      setError("");

      const [categoryResponse, areaResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/categories`),
        fetch(`${API_BASE_URL}/api/areas`),
      ]);

      const categoryData = await categoryResponse.json();
      const areaData = await areaResponse.json();

      if (!categoryResponse.ok) {
        throw new Error(
          categoryData.message || "Unable to load categories."
        );
      }

      if (!areaResponse.ok) {
        throw new Error(areaData.message || "Unable to load areas.");
      }

      const categoryList =
        categoryData.categories ||
        categoryData.data ||
        [];

      const areaList =
        areaData.areas ||
        areaData.data ||
        [];

      setCategories(
        Array.isArray(categoryList) ? categoryList : []
      );

      setAreas(
        Array.isArray(areaList) ? areaList : []
      );
    } catch (err) {
      setError(err.message || "Unable to load form data.");
    } finally {
      setLoadingData(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleAreaChange(areaId) {
    setFormData((previous) => {
      const alreadySelected =
        previous.serviceAreas.includes(areaId);

      return {
        ...previous,
        serviceAreas: alreadySelected
          ? previous.serviceAreas.filter((id) => id !== areaId)
          : [...previous.serviceAreas, areaId],
      };
    });
  }

  function handleCoverageChange(event) {
    const value = event.target.value;

    setFormData((previous) => ({
      ...previous,
      coverageType: value,
      serviceAreas: [],
    }));
  }

  function handleImageChange(event) {
    const selectedFiles = Array.from(event.target.files || []);

    setError("");

    if (images.length + selectedFiles.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setError("Only JPG, PNG and WebP images are allowed.");
        event.target.value = "";
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError("Each image must be smaller than 5 MB.");
        event.target.value = "";
        return;
      }
    }

    setImages((previous) => [...previous, ...selectedFiles]);
    event.target.value = "";
  }

  function removeImage(index) {
    setImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );
  }

  async function uploadServiceImages(serviceId) {
    if (images.length === 0) return;

    const imageData = new FormData();

    images.forEach((image) => {
      imageData.append("images", image);
    });

    const response = await fetch(
      `${API_BASE_URL}/api/uploads/${serviceId}/service-images`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: imageData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Service was created, but image upload failed."
      );
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.serviceName.trim()) {
      setError("Enter a service name.");
      return;
    }

    if (!formData.category) {
      setError("Select a category.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Enter a service description.");
      return;
    }

    if (!formData.pricingDetails.trim()) {
      setError("Enter your pricing details.");
      return;
    }

    if (
      formData.price !== "" &&
      (!Number.isFinite(Number(formData.price)) ||
        Number(formData.price) < 0)
    ) {
      setError("Enter a valid price.");
      return;
    }

    if (
      formData.coverageType === "Selected Areas" &&
      formData.serviceAreas.length === 0
    ) {
      setError("Select at least one service area.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        serviceName: formData.serviceName.trim(),
        category: formData.category,
        description: formData.description.trim(),
        pricingDetails: formData.pricingDetails.trim(),
        price:
          formData.price === ""
            ? null
            : Number(formData.price),
        coverageType: formData.coverageType,
        serviceAreas:
          formData.coverageType === "Selected Areas"
            ? formData.serviceAreas
            : [],
      };

      // Step 1: Create the service.
      const response = await fetch(
        `${API_BASE_URL}/api/services`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to create service."
        );
      }

      const createdService =
        data.service ||
        data.data?.service ||
        data.data;

      const serviceId =
        createdService?._id ||
        data.service?._id;

      if (!serviceId) {
        throw new Error(
          "Service was created, but its ID was not returned. Check My Services."
        );
      }

      // Step 2: Upload images after service creation.
      if (images.length > 0) {
        await uploadServiceImages(serviceId);
      }

      setSuccess("Service added successfully.");

      setTimeout(() => {
        navigate("/provider/services");
      }, 1000);
    } catch (err) {
      setError(err.message || "Something went wrong.");

      if (
        err.message?.toLowerCase().includes("profile")
      ) {
        setError(
          `${err.message} Complete your provider profile before adding a service.`
        );
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-600">
          Loading service form...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link
            to="/provider/services"
            className="text-sm font-semibold text-blue-700 hover:text-blue-900"
          >
            ← Back to My Services
          </Link>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            Add New Service
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Add your service details so customers in Puducherry
            can find and contact you.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* Basic information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Service Information
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Service Name *
                </label>

                <input
                  type="text"
                  name="serviceName"
                  value={formData.serviceName}
                  onChange={handleChange}
                  placeholder="Example: Electrical Wiring and Repair"
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category *
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option
                      key={category._id}
                      value={category._id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                {categories.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    No categories were returned by the server.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description *
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your service, experience and the work you provide..."
                  rows={5}
                  maxLength={1000}
                  required
                  className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {formData.description.length}/1000
                </p>
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Pricing Information
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Starting Price (₹)
                </label>

                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Example: 500"
                  min="0"
                  step="0.01"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Leave empty if the price depends on the work.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Pricing Details *
                </label>

                <input
                  type="text"
                  name="pricingDetails"
                  value={formData.pricingDetails}
                  onChange={handleChange}
                  placeholder="Example: Per visit / Per hour"
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* Coverage */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Service Coverage
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select the areas where you provide this service.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-blue-400">
                <input
                  type="radio"
                  name="coverageType"
                  value="All Puducherry"
                  checked={
                    formData.coverageType === "All Puducherry"
                  }
                  onChange={handleCoverageChange}
                  className="mt-1 accent-blue-600"
                />

                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    All Puducherry
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Available throughout Puducherry.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-blue-400">
                <input
                  type="radio"
                  name="coverageType"
                  value="Selected Areas"
                  checked={
                    formData.coverageType === "Selected Areas"
                  }
                  onChange={handleCoverageChange}
                  className="mt-1 accent-blue-600"
                />

                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Selected Areas
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Choose only the areas you serve.
                  </span>
                </span>
              </label>
            </div>

            {formData.coverageType === "Selected Areas" && (
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Select Service Areas *
                </h3>

                {areas.length === 0 ? (
                  <p className="text-sm text-amber-700">
                    No areas were returned by the server.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {areas.map((area) => (
                      <label
                        key={area._id}
                        className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={formData.serviceAreas.includes(
                            area._id
                          )}
                          onChange={() =>
                            handleAreaChange(area._id)
                          }
                          className="h-4 w-4 rounded accent-blue-600"
                        />

                        {area.name}
                      </label>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-xs text-slate-500">
                  {formData.serviceAreas.length} area(s) selected
                </p>
              </div>
            )}
          </section>

          {/* Images */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Service Images
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Upload up to 5 photos of your work. JPG, PNG and
              WebP formats, maximum 5 MB each.
            </p>

            <div className="mt-5">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50">
                <span className="text-3xl text-slate-400">
                  +
                </span>

                <span className="mt-2 text-sm font-semibold text-slate-700">
                  Choose Images
                </span>

                <span className="mt-1 text-xs text-slate-500">
                  {images.length}/{MAX_IMAGES} images selected
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageChange}
                  disabled={images.length >= MAX_IMAGES}
                  className="hidden"
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                {images.map((image, index) => (
                  <div
                    key={`${image.name}-${index}`}
                    className="relative"
                  >
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Service preview ${index + 1}`}
                      className="h-28 w-full rounded-xl object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white shadow hover:bg-red-700"
                      aria-label="Remove image"
                    >
                      ×
                    </button>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {image.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/provider/services"
              className="rounded-xl border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-700 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving Service..." : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
