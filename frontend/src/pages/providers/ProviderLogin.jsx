
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ProviderLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (password.length > 128) {
      setError("Password cannot exceed 128 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token || !data.provider) {
        throw new Error("Login response is incomplete.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "provider",
        JSON.stringify(data.provider)
      );

      navigate("/provider/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7ED] px-4 py-10">
      <div className="mx-auto grid min-h-[600px] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">

        {/* Left section */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#172554] p-12 text-white lg:flex">
          <div>
            <Link to="/" className="text-2xl font-bold tracking-wide">
              NEIGHBOURHOOD
              <span className="block text-[#F97316]">NETWORK</span>
            </Link>

            <div className="mt-20">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-300">
                Provider Portal
              </p>

              <h1 className="mt-5 text-5xl font-bold leading-tight">
                Welcome
                <br />
                back.
              </h1>

              <p className="mt-6 max-w-md leading-7 text-blue-100">
                Log in to manage your services, update your
                information and connect with customers across
                Puducherry.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6">
            <p className="text-lg font-semibold">
              Your local network awaits.
            </p>
            <p className="mt-2 text-sm text-blue-100">
              Manage your professional services in one place.
            </p>
          </div>

          <div className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full border-[45px] border-orange-500/20" />
        </div>

        {/* Login form */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">

            <div className="mb-8">
              <Link
                to="/"
                className="text-sm font-semibold text-blue-700 hover:text-orange-600"
              >
                ← Back to Home
              </Link>

              <p className="mt-8 text-sm font-bold uppercase tracking-widest text-orange-600">
                Provider Account
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#172554]">
                Login to your account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Enter your account details to continue.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-700">
                    Password
                  </label>

                  <Link
                    to="/provider/forgot-password"
                    className="text-xs font-semibold text-blue-700 hover:text-orange-600"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    maxLength={128}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-20 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#172554] px-5 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login to Dashboard"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/provider/register"
                className="font-bold text-blue-700 hover:text-orange-600"
              >
                Register
              </Link>
            </p>

            <p className="mt-8 text-center text-xs text-gray-400">
             Service Connect· PUDUCHERRY
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
