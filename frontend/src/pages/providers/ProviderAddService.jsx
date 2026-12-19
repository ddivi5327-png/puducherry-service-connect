
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const initialFormData = {
  serviceName: "",
  category: "",
  description: "",
  pricingDetails: "",
  price: "",
  coverageType: "All Puducherry",
  serviceAreas: [],
};

export default function ProviderAddService() {
  const navigate = useNavigate();

  // const token = sessionStorage.getItem("token");
const token = localStorage.getItem("token");
  const [formData, setFormData] = useState(initialFormData);
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!token) {
      navigate("/provider/login");
      return;
    }

    fetchFormData();
  }, []);

  const fetchFormData = async () => {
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
          categoryData.message || "Failed to load categories."
        );
      }

      if (!areaResponse.ok) {
        throw new Error(areaData.message || "Failed to load areas.");
      }

      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : categoryData.categories || categoryData.data || []
      );

      setAreas(
        Array.isArray(areaData)
          ? areaData
          : areaData.areas || areaData.data || []
      );
    } catch (err) {
      setError(err.message || "Unable to load form data.");
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleCoverageChange = (e) => {
    const value = e.target.value;

    setFormData((previous) => ({
      ...previous,
      coverageType: value,
      serviceAreas: value === "All Puducherry" ? [] : previous.serviceAreas,
    }));
  };

  const handleAreaChange = (areaId) => {
    setFormData((previous) => {
      const alreadySelected = previous.serviceAreas.includes(areaId);

      return {
        ...previous,
        serviceAreas: alreadySelected
          ? previous.serviceAreas.filter((id) => id !== areaId)
          : [...previous.serviceAreas, areaId],
      };
    });
  };

  const validateForm = () => {
    if (!formData.serviceName.trim()) {
      return "Please enter the service name.";
    }

    if (!formData.category) {
      return "Please select a category.";
    }

    if (!formData.description.trim()) {
      return "Please enter the service description.";
    }

    if (!formData.pricingDetails.trim()) {
      return "Please enter the pricing details.";
    }

    if (
      formData.price === "" ||
      Number.isNaN(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      return "Please enter a valid service price.";
    }

    if (
      formData.coverageType === "Selected Areas" &&
      formData.serviceAreas.length === 0
    ) {
      return "Please select at least one service area.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceName: formData.serviceName.trim(),
          category: formData.category,
          description: formData.description.trim(),
          pricingDetails: formData.pricingDetails.trim(),
          price: Number(formData.price),
          coverageType: formData.coverageType,
          serviceAreas:
            formData.coverageType === "All Puducherry"
              ? []
              : formData.serviceAreas,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create service.");
      }

      setSuccess("Service added successfully!");

      setFormData(initialFormData);

      setTimeout(() => {
        navigate("/provider/services");
      }, 1000);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <p className="text-slate-600 dark:text-slate-300">
          Loading service form...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate("/provider/services")}
            className="mb-5 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            ← Back to My Services
          </button>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Add New Service
          </h1>

          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Add your service details so customers can find and contact you.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300">
              {success}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Service Name *
            </label>

            <input
              type="text"
              name="serviceName"
              value={formData.serviceName}
              onChange={handleChange}
              placeholder="Example: Electrical Wiring and Repair"
              maxLength={100}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-950"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Service Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-950"
            >
              <option value="">Select a category</option>

              {categories.map((category) => (
                <option
                  key={category._id || category.id}
                  value={category._id || category.id}
                >
                  {category.name || category.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Service Description *
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              maxLength={2000}
              placeholder="Describe your service, experience and the work you provide..."
              className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-950"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.description.length}/2000
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Pricing Details *
            </label>

            <input
              type="text"
              name="pricingDetails"
              value={formData.pricingDetails}
              onChange={handleChange}
              placeholder="Example: Price depends on the work"
              maxLength={300}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-950"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Starting Price (₹) *
            </label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="Enter starting price"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-indigo-950"
            />
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Service Coverage *
            </label>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-400 dark:border-slate-700">
                <input
                  type="radio"
                  name="coverageType"
                  value="All Puducherry"
                  checked={formData.coverageType === "All Puducherry"}
                  onChange={handleCoverageChange}
                  className="mt-1 accent-indigo-600"
                />

                <span>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                    All Puducherry
                  </span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    I provide this service throughout Puducherry.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-400 dark:border-slate-700">
                <input
                  type="radio"
                  name="coverageType"
                  value="Selected Areas"
                  checked={formData.coverageType === "Selected Areas"}
                  onChange={handleCoverageChange}
                  className="mt-1 accent-indigo-600"
                />

                <span>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Selected Areas
                  </span>
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    I provide this service only in selected areas.
                  </span>
                </span>
              </label>
            </div>
          </div>

          {formData.coverageType === "Selected Areas" && (
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <label className="mb-3 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Select Service Areas *
              </label>

              {areas.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No service areas are currently available.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {areas.map((area) => {
                    const areaId = area._id || area.id;
                    const areaName = area.name || area.areaName;

                    return (
                      <label
                        key={areaId}
                        className="flex cursor-pointer items-center gap-3 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-700 transition hover:bg-indigo-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={formData.serviceAreas.includes(areaId)}
                          onChange={() => handleAreaChange(areaId)}
                          className="h-4 w-4 accent-indigo-600"
                        />

                        {areaName}
                      </label>
                    );
                  })}
                </div>
              )}

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Selected areas: {formData.serviceAreas.length}
              </p>
            </div>
          )}

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Adding Service..." : "Add Service"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/provider/services")}
              disabled={loading}
              className="mt-3 w-full rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
