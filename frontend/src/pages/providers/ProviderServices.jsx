
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function getId(value) {
  if (!value) return "";
  if (typeof value === "object") return value._id || value.id || "";
  return value;
}

function ProviderServices() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [services, setServices] = useState([]);
  const [deletedServices, setDeletedServices] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [editForm, setEditForm] = useState({
    serviceName: "",
    description: "",
    price: "",
  });

  const getHeaders = useCallback(() => ({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }), [token]);

  const handleUnauthorized = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("provider");
    navigate("/provider/login", { replace: true });
  }, [navigate]);

  const loadServices = useCallback(async () => {
    if (!token) {
      handleUnauthorized();
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [activeResponse, deletedResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/services/my-services`, {
          headers: getHeaders(),
        }),
        fetch(`${API_BASE_URL}/api/services/my-services/deleted`, {
          headers: getHeaders(),
        }),
      ]);

      if (
        activeResponse.status === 401 ||
        deletedResponse.status === 401
      ) {
        handleUnauthorized();
        return;
      }

      const activeData = await activeResponse.json();
      const deletedData = await deletedResponse.json();

      if (!activeResponse.ok) {
        throw new Error(
          activeData.message || "Unable to load your services."
        );
      }

      if (!deletedResponse.ok) {
        throw new Error(
          deletedData.message || "Unable to load deleted services."
        );
      }

      setServices(activeData.services || []);
      setDeletedServices(deletedData.services || []);
    } catch (err) {
      setError(err.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  }, [token, getHeaders, handleUnauthorized]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const currentServices =
    activeTab === "active" ? services : deletedServices;

  const filteredServices = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return currentServices;

    return currentServices.filter((service) => {
      const category =
        typeof service.category === "object"
          ? service.category?.name
          : service.category;

      return (
        (service.serviceName || "").toLowerCase().includes(searchText) ||
        String(category || "").toLowerCase().includes(searchText)
      );
    });
  }, [currentServices, search]);

  // Open edit popup
  const openEditModal = (service) => {
    setEditingService(service);

    setEditForm({
      serviceName: service.serviceName || "",
      description: service.description || "",
      price: service.price ?? "",
    });

    setError("");
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingService(null);
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update service
  const handleUpdateService = async (event) => {
    event.preventDefault();

    if (!editingService) return;

    const serviceId = editingService._id || editingService.id;

    if (!editForm.serviceName.trim()) {
      setError("Please enter a service name.");
      return;
    }

    if (!editForm.description.trim()) {
      setError("Please enter a service description.");
      return;
    }

    if (
      editForm.price !== "" &&
      (!Number.isFinite(Number(editForm.price)) ||
        Number(editForm.price) < 0)
    ) {
      setError("Please enter a valid price.");
      return;
    }

    setActionLoading(serviceId);
    setError("");
    setMessage("");

    try {
      const category = getId(editingService.category);

      const serviceAreas = Array.isArray(editingService.serviceAreas)
        ? editingService.serviceAreas.map(getId)
        : [];

      const response = await fetch(
        `${API_BASE_URL}/api/services/${serviceId}`,
        {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify({
            serviceName: editForm.serviceName.trim(),
            description: editForm.description.trim(),
            category,
            price:
              editForm.price === ""
                ? undefined
                : Number(editForm.price),
            pricingDetails: editingService.pricingDetails,
            coverageType: editingService.coverageType,
            serviceAreas,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to update service.");
      }

      closeEditModal();
      setMessage(data.message || "Service updated successfully.");

      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  // Open delete popup
  const openDeleteModal = (serviceId) => {
    setSelectedServiceId(serviceId);
    setError("");
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedServiceId("");
  };

  // Delete service
  const handleDelete = async () => {
    if (!selectedServiceId) return;

    setActionLoading(selectedServiceId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/services/${selectedServiceId}`,
        {
          method: "DELETE",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete service.");
      }

      closeDeleteModal();
      setMessage(data.message || "Service deleted successfully.");

      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  // Hide or show service
  const handleVisibility = async (serviceId) => {
    setActionLoading(serviceId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/services/${serviceId}/visibility`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to update visibility.");
      }

      setMessage(data.message || "Service visibility updated.");
      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  // Restore deleted service
  const handleRestore = async (serviceId) => {
    setActionLoading(serviceId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/services/${serviceId}/restore`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to restore service.");
      }

      setMessage(data.message || "Service restored successfully.");
      await loadServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("provider");
    navigate("/provider/login", { replace: true });
  };

  const getCategoryName = (service) => {
    if (service.category && typeof service.category === "object") {
      return service.category.name || "Uncategorized";
    }

    return service.category || "Uncategorized";
  };

  const getPrice = (service) => {
    if (service.price !== undefined && service.price !== null) {
      return `₹${service.price}`;
    }

    return "Price not specified";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-lg font-extrabold text-blue-950">
            NEIGHBOURHOOD
            <span className="text-orange-500"> NETWORK</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/provider/dashboard"
              className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:block"
            >
              Dashboard
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 md:py-10">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
              Provider Workspace
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              My Services
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your services offered in Puducherry.
            </p>
          </div>

          <button
            onClick={() => navigate("/provider/services/add")}
            className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600"
          >
            + Add New Service
          </button>
        </div>

        {/* Summary */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total Active Services</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {services.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Visible Services</p>
            <p className="mt-2 text-3xl font-extrabold text-green-600">
              {services.filter(
                (service) => service.visibility === "Visible"
              ).length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Hidden Services</p>
            <p className="mt-2 text-3xl font-extrabold text-orange-500">
              {services.filter(
                (service) => service.visibility === "Hidden"
              ).length}
            </p>
          </div>
        </section>

        {/* Messages */}
        {message && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Search and tabs */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab("active")}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${
                  activeTab === "active"
                    ? "bg-blue-950 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Active Services ({services.length})
              </button>

              <button
                onClick={() => setActiveTab("deleted")}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${
                  activeTab === "deleted"
                    ? "bg-blue-950 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Deleted ({deletedServices.length})
              </button>
            </div>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your services..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 md:max-w-xs"
            />
          </div>
        </section>

        {/* Services */}
        <section className="mt-6">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your services...
              </p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
              <div className="text-4xl">🛠️</div>

              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {activeTab === "active"
                  ? "No services found"
                  : "No deleted services"}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                {activeTab === "active"
                  ? "You have not added any services yet."
                  : "Your deleted services will appear here."}
              </p>

              {activeTab === "active" && (
                <button
                  onClick={() => navigate("/provider/services/add")}
                  className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600"
                >
                  Add Your First Service
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredServices.map((service) => {
                const serviceId = service._id || service.id;
                const isBusy = actionLoading === serviceId;

                return (
                  <article
                    key={serviceId}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="border-b border-slate-100 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {getCategoryName(service)}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            service.visibility === "Visible"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {service.visibility || "Hidden"}
                        </span>
                      </div>

                      <h2 className="mt-4 text-lg font-bold text-slate-900">
                        {service.serviceName}
                      </h2>
                    </div>

                    <div className="space-y-4 p-5">
                      <p className="line-clamp-3 min-h-[60px] text-sm leading-6 text-slate-500">
                        {service.description || "No description provided."}
                      </p>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-400">Price</p>
                          <p className="mt-1 font-bold text-slate-900">
                            {getPrice(service)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-slate-400">Coverage</p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {service.coverageType || "Not specified"}
                          </p>
                        </div>
                      </div>

                      {activeTab === "active" ? (
                        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                          <button
                            disabled={isBusy}
                            onClick={() => openEditModal(service)}
                            className="rounded-xl border border-blue-200 px-3 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            disabled={isBusy}
                            onClick={() => handleVisibility(serviceId)}
                            className="rounded-xl border border-orange-200 px-3 py-2.5 text-sm font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
                          >
                            {isBusy
                              ? "Please wait..."
                              : service.visibility === "Visible"
                                ? "Hide"
                                : "Show"}
                          </button>

                          <button
                            disabled={isBusy}
                            onClick={() => openDeleteModal(serviceId)}
                            className="col-span-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            Delete Service
                          </button>
                        </div>
                      ) : (
                        <button
                          disabled={isBusy}
                          onClick={() => handleRestore(serviceId)}
                          className="w-full rounded-xl bg-green-600 px-4 py-3 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          {isBusy ? "Please wait..." : "Restore Service"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-8 text-center">
          <button
            onClick={loadServices}
            disabled={loading}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Refresh Services
          </button>
        </div>
      </main>

      {/* EDIT MODAL */}
      {showEditModal && editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-orange-500">
                  SERVICE MANAGEMENT
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  Edit Service
                </h2>
              </div>

              <button
                onClick={closeEditModal}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100"
                aria-label="Close edit popup"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateService} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Service Name
                </label>
                <input
                  type="text"
                  name="serviceName"
                  value={editForm.serviceName}
                  onChange={handleEditChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  rows={4}
                  required
                  className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Price (₹)
                </label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={editForm.price}
                  onChange={handleEditChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={Boolean(actionLoading)}
                  className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={Boolean(actionLoading)}
                  className="rounded-xl bg-blue-950 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {actionLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl font-bold text-red-600">
              !
            </div>

            <h2 className="mt-5 text-center text-xl font-bold text-slate-900">
              Delete Service?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-slate-500">
              Are you sure you want to delete this service?
              You can restore it later from Deleted Services.
            </p>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={Boolean(actionLoading)}
                className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={Boolean(actionLoading)}
                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProviderServices;
