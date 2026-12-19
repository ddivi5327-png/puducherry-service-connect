
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const initialForm = {
  name: "",
  description: "",
  experience: 0,
  workingDays: [],
  workingHours: {
    start: "09:00",
    end: "18:00",
  },
  availabilityStatus: "Available",
};

export default function ProviderProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accountStatus, setAccountStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/provider/login");
      return;
    }

    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/providers/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load profile.");
      }

      const provider = data.provider;

      if (!provider) {
        throw new Error("Provider profile not found.");
      }

      setForm({
        name: provider.name || "",
        description: provider.description || "",
        experience: provider.experience ?? 0,
        workingDays: provider.workingDays || [],
        workingHours: {
          start: provider.workingHours?.start || "09:00",
          end: provider.workingHours?.end || "18:00",
        },
        availabilityStatus:
          provider.availabilityStatus || "Available",
      });

      setEmail(provider.email || "");
      setPhone(provider.phone || "");
      setAccountStatus(provider.accountStatus || "");
      
      const savedProvider = localStorage.getItem("provider");

      if (savedProvider) {
        const oldProvider = JSON.parse(savedProvider);

        localStorage.setItem(
          "provider",
          JSON.stringify({
            ...oldProvider,
            ...provider,
          })
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleWorkingHoursChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [name]: value,
      },
    }));
  };

  const handleWorkingDayChange = (day) => {
    setForm((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((item) => item !== day)
        : [...prev.workingDays, day],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (form.description.length > 500) {
      setError("Description cannot exceed 500 characters.");
      return;
    }

    if (Number(form.experience) < 0) {
      setError("Experience cannot be negative.");
      return;
    }

    if (form.workingDays.length === 0) {
      setError("Please select at least one working day.");
      return;
    }

    if (form.workingHours.start >= form.workingHours.end) {
      setError("End time must be later than start time.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        experience: Number(form.experience),
        workingDays: form.workingDays,
        workingHours: form.workingHours,
        availabilityStatus: form.availabilityStatus,
      };

      const response = await fetch(
        `${API_BASE_URL}/api/providers/me`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      if (data.provider) {
        const savedProvider = localStorage.getItem("provider");
        const oldProvider = savedProvider
          ? JSON.parse(savedProvider)
          : {};

        localStorage.setItem(
          "provider",
          JSON.stringify({
            ...oldProvider,
            ...data.provider,
          })
        );

        setEmail(data.provider.email || email);
        setPhone(data.provider.phone || phone);
        setAccountStatus(
          data.provider.accountStatus || accountStatus
        );
      }

      setSuccess(
        data.message || "Profile updated successfully."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50">
        <p className="text-lg font-semibold text-blue-950">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-orange-600">
               Service Connect
            </p>

            <h1 className="mt-2 text-3xl font-bold text-blue-950">
              Provider Profile
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Manage your professional information and availability.
            </p>
          </div>

          <Link
            to="/provider/dashboard"
            className="rounded-xl border border-blue-200 bg-white px-5 py-3 font-semibold text-blue-950 transition hover:bg-blue-50"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Personal Information */}
          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-blue-950">
              Personal Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Provider Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 outline-none"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Email cannot be changed here.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>

                <input
                  type="text"
                  value={phone}
                
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 outline-none"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Phone number cannot be changed here.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Account Status
                </label>

                <input
                  type="text"
                  value={accountStatus || "Not available"}
                  
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 outline-none"
                />
              </div>

            </div>
          </section>

          {/* Professional Information */}
          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-blue-950">
              Professional Information
            </h2>

            <div className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  About Your Services
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={500}
                  placeholder="Describe your professional experience and services..."
                  className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.description.length}/500 characters
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Years of Experience
                </label>

                <input
                  type="number"
                  name="experience"
                  min="0"
                  value={form.experience}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 sm:max-w-xs"
                />
              </div>

            </div>
          </section>

          {/* Working Schedule */}
          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-blue-950">
              Working Schedule
            </h2>

            <div>
              <label className="mb-3 block text-sm font-semibold text-gray-700">
                Working Days
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {WEEKDAYS.map((day) => (
                  <label
                    key={day}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                      form.workingDays.includes(day)
                        ? "border-orange-500 bg-orange-50 text-orange-700"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.workingDays.includes(day)}
                      onChange={() => handleWorkingDayChange(day)}
                      className="accent-orange-500"
                    />

                    {day}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Starting Time
                </label>

                <input
                  type="time"
                  name="start"
                  value={form.workingHours.start}
                  onChange={handleWorkingHoursChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Ending Time
                </label>

                <input
                  type="time"
                  name="end"
                  value={form.workingHours.end}
                  onChange={handleWorkingHoursChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

            </div>
          </section>

          {/* Availability */}
          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-4 text-xl font-bold text-blue-950">
              Availability Status
            </h2>

            <p className="mb-4 text-sm text-gray-500">
              Let customers know whether you are currently available.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              {["Available", "Busy", "Unavailable"].map((status) => (
                <label
                  key={status}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    form.availabilityStatus === status
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="availabilityStatus"
                    value={status}
                    checked={form.availabilityStatus === status}
                    onChange={handleChange}
                    className="accent-orange-500"
                  />

                  <span className="font-semibold text-gray-700">
                    {status}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* Save */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              to="/provider/dashboard"
              className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-center font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-orange-500 px-8 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
