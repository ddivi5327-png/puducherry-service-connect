
import { useNavigate, Link } from "react-router-dom";

function ProviderDashboard() {
  const navigate = useNavigate();

  let provider = {};

  try {
    provider = JSON.parse(localStorage.getItem("provider") || "{}");
  } catch {
    provider = {};
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("provider");
    navigate("/provider/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        {/* <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4"> */}
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="text-xl font-extrabold text-blue-950">
            NEIGHBOURHOOD
            <span className="text-orange-500"> NETWORK</span>
          </Link>

          <button
            onClick={handleLogout}
            className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </header>

      {/* <main className="mx-auto max-w-7xl px-5 py-10"> */}
      <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome */}
        <section className="rounded-3xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white shadow-lg md:p-10">
          <p className="mb-3 text-sm font-medium text-blue-200">
            PROVIDER DASHBOARD
          </p>

          <h1 className="text-3xl font-extrabold md:text-4xl">
            Welcome, {provider.name || "Provider"}!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
            Manage your services, update your profile, and connect with
            customers across Puducherry.
          </p>

          <div className="mt-6">
            <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
              Account: {provider.accountStatus || "Registered"}
            </span>
          </div>
        </section>

        {/* Dashboard heading */}
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-slate-900">
            Your Workspace
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Choose an option to manage your provider account.
          </p>
        </section>

        {/* Dashboard cards */}
        <section className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-2xl">
              🛠️
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              My Services
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              View and manage the services you have added.
            </p>

            <button
              onClick={() =>
                navigate("/provider/services")
              }
              className="mt-5 w-full rounded-xl bg-blue-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Manage Services
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-2xl">
              ➕
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Add New Service
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Add a new service and make it available to customers.
            </p>

            <button
              onClick={() =>
                navigate("/provider/services/add")
              }
              className="mt-5 w-full rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Add Service
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
              👤
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              My Profile
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              View and update your provider information and availability.
            </p>

            <button
              onClick={() =>
                navigate("/provider/profile")
              }
              className="mt-5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Profile
            </button>
          </div>
        </section>

        {/* Provider information */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Provider Information
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Provider Name</p>
              <p className="mt-1 font-semibold text-slate-900">
                {provider.name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Email Address</p>
              <p className="mt-1 font-semibold text-slate-900">
                {provider.email || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Phone Number</p>
              <p className="mt-1 font-semibold text-slate-900">
                {provider.phone || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Account Status</p>
              <p className="mt-1 font-semibold text-green-600">
                {provider.accountStatus || "Registered"}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProviderDashboard;














// import { useEffect, useState } from "react";
// import { useNavigate, Link } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// function ProviderDashboard() {
//   const navigate = useNavigate();

//   const [provider, setProvider] = useState(() => {
//     try {
//       return JSON.parse(localStorage.getItem("provider") || "{}");
//     } catch {
//       return {};
//     }
//   });

//   const [services, setServices] = useState([]);
//   const [rating, setRating] = useState(0);
//   const [totalReviews, setTotalReviews] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     if (!token) {
//       navigate("/provider/login", { replace: true });
//       return;
//     }

//     loadDashboard();
//   }, []);

//   const loadDashboard = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const headers = {
//         Authorization: `Bearer ${token}`,
//       };

//       const [profileResponse, servicesResponse] =
//         await Promise.all([
//           fetch(`${API_BASE_URL}/api/providers/me`, {
//             headers,
//           }),
//           fetch(`${API_BASE_URL}/api/services/my-services`, {
//             headers,
//           }),
//         ]);

//       const profileData = await profileResponse.json();
//       const servicesData = await servicesResponse.json();

//       if (
//         profileResponse.status === 401 ||
//         servicesResponse.status === 401
//       ) {
//         localStorage.removeItem("token");
//         localStorage.removeItem("provider");
//         navigate("/provider/login", { replace: true });
//         return;
//       }

//       if (!profileResponse.ok) {
//         throw new Error(
//           profileData.message || "Unable to load provider profile."
//         );
//       }

//       if (!servicesResponse.ok) {
//         throw new Error(
//           servicesData.message || "Unable to load services."
//         );
//       }

//       const currentProvider = profileData.provider || {};

//       setProvider(currentProvider);

//       localStorage.setItem(
//         "provider",
//         JSON.stringify(currentProvider)
//       );

//       // Support common response structures.
//       const serviceList = Array.isArray(servicesData)
//         ? servicesData
//         : servicesData.services ||
//           servicesData.data?.services ||
//           [];

//       setServices(serviceList);

//       // Load provider rating summary.
//       if (currentProvider.id || currentProvider._id) {
//         const providerId =
//           currentProvider.id || currentProvider._id;

//         const ratingResponse = await fetch(
//           `${API_BASE_URL}/api/providers/${providerId}`
//         );

//         const ratingData = await ratingResponse.json();

//         if (ratingResponse.ok) {
//           setRating(
//             ratingData.ratingSummary?.averageRating || 0
//           );

//           setTotalReviews(
//             ratingData.ratingSummary?.totalReviews || 0
//           );
//         }
//       }
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("provider");
//     navigate("/provider/login", { replace: true });
//   };

//   const activeServices = services.filter(
//     (service) =>
//       service.visibility === "Visible" &&
//       service.isDeleted !== true
//   );

//   const hiddenServices = services.filter(
//     (service) =>
//       service.visibility === "Hidden" &&
//       service.isDeleted !== true
//   );

//   const totalServices = services.filter(
//     (service) => service.isDeleted !== true
//   ).length;

//   const recentServices = [...services]
//     .filter((service) => service.isDeleted !== true)
//     .sort(
//       (a, b) =>
//         new Date(b.createdAt || 0) -
//         new Date(a.createdAt || 0)
//     )
//     .slice(0, 5);

//   if (loading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-50">
//         <p className="font-semibold text-blue-950">
//           Loading dashboard...
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-50">
//       {/* Header */}
//       <header className="border-b border-slate-200 bg-white">
//         <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
//           <Link to="/" className="text-xl font-extrabold text-blue-950">
//             NEIGHBOURHOOD
//             <span className="text-orange-500"> NETWORK</span>
//           </Link>

//           <button
//             onClick={handleLogout}
//             className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
//           >
//             Logout
//           </button>
//         </div>
//       </header>

//       <main className="mx-auto max-w-7xl px-5 py-10">
//         {/* Welcome */}
//         <section className="rounded-3xl bg-gradient-to-r from-blue-950 to-blue-800 p-8 text-white shadow-lg md:p-10">
//           <p className="mb-3 text-sm font-medium text-blue-200">
//             PROVIDER DASHBOARD
//           </p>

//           <h1 className="text-3xl font-extrabold md:text-4xl">
//             Welcome, {provider.name || "Provider"}!
//           </h1>

//           <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 md:text-base">
//             Manage your services, update your profile, and connect with
//             customers across Puducherry.
//           </p>

//           <div className="mt-6 flex flex-wrap gap-3">
//             <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
//               Account: {provider.accountStatus || "Registered"}
//             </span>

//             <span className="rounded-full bg-white/15 px-4 py-2 text-sm">
//               Availability: {provider.availabilityStatus || "Not set"}
//             </span>
//           </div>
//         </section>

//         {/* Error */}
//         {error && (
//           <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
//             {error}
//             <button
//               onClick={loadDashboard}
//               className="ml-3 font-bold underline"
//             >
//               Retry
//             </button>
//           </div>
//         )}

//         {/* Statistics */}
//         <section className="mt-10">
//           <div className="flex flex-wrap items-center justify-between gap-3">
//             <div>
//               <h2 className="text-2xl font-bold text-slate-900">
//                 Dashboard Overview
//               </h2>
//               <p className="mt-2 text-sm text-slate-500">
//                 Your service performance at a glance.
//               </p>
//             </div>

//             <button
//               onClick={loadDashboard}
//               className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
//             >
//               Refresh
//             </button>
//           </div>

//           <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
//             {[
//               {
//                 title: "Total Services",
//                 value: totalServices,
//                 color: "bg-blue-100 text-blue-700",
//                 icon: "🛠️",
//               },
//               {
//                 title: "Active Services",
//                 value: activeServices.length,
//                 color: "bg-green-100 text-green-700",
//                 icon: "✓",
//               },
//               {
//                 title: "Hidden Services",
//                 value: hiddenServices.length,
//                 color: "bg-orange-100 text-orange-700",
//                 icon: "◉",
//               },
//               {
//                 title: "Average Rating",
//                 value: rating.toFixed(1),
//                 color: "bg-yellow-100 text-yellow-700",
//                 icon: "★",
//                 subtitle: `${totalReviews} customer reviews`,
//               },
//             ].map((item) => (
//               <div
//                 key={item.title}
//                 className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
//               >
//                 <div className="flex items-center justify-between">
//                   <p className="text-sm font-semibold text-slate-500">
//                     {item.title}
//                   </p>

//                   <span
//                     className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${item.color}`}
//                   >
//                     {item.icon}
//                   </span>
//                 </div>

//                 <p className="mt-4 text-3xl font-extrabold text-slate-900">
//                   {item.value}
//                 </p>

//                 {item.subtitle && (
//                   <p className="mt-2 text-xs text-slate-500">
//                     {item.subtitle}
//                   </p>
//                 )}
//               </div>
//             ))}
//           </div>
//         </section>

//         {/* Quick Actions */}
//         <section className="mt-10">
//           <h2 className="text-2xl font-bold text-slate-900">
//             Quick Actions
//           </h2>

//           <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
//             <ActionCard
//               icon="🛠️"
//               title="My Services"
//               description="View and manage your services."
//               button="Manage Services"
//               onClick={() => navigate("/provider/services")}
//             />

//             <ActionCard
//               icon="➕"
//               title="Add New Service"
//               description="Publish another service for customers."
//               button="Add Service"
//               orange
//               onClick={() => navigate("/provider/services/add")}
//             />

//             <ActionCard
//               icon="👤"
//               title="My Profile"
//               description="Update your provider information."
//               button="View Profile"
//               onClick={() => navigate("/provider/profile")}
//             />
//           </div>
//         </section>

//         {/* Recent Services */}
//         <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-wrap items-center justify-between gap-3">
//             <div>
//               <h2 className="text-xl font-bold text-slate-900">
//                 Recently Added Services
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Your latest service listings.
//               </p>
//             </div>

//             <Link
//               to="/provider/services"
//               className="text-sm font-bold text-orange-600 hover:text-orange-700"
//             >
//               View All →
//             </Link>
//           </div>

//           {recentServices.length === 0 ? (
//             <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
//               <p className="font-semibold text-slate-700">
//                 No services added yet.
//               </p>

//               <button
//                 onClick={() => navigate("/provider/services/add")}
//                 className="mt-4 rounded-xl bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600"
//               >
//                 Add Your First Service
//               </button>
//             </div>
//           ) : (
//             <div className="mt-6 divide-y divide-slate-100">
//               {recentServices.map((service) => (
//                 <div
//                   key={service._id}
//                   className="flex flex-wrap items-center justify-between gap-4 py-4"
//                 >
//                   <div>
//                     <h3 className="font-bold text-slate-900">
//                       {service.serviceName}
//                     </h3>

//                     <p className="mt-1 text-sm text-slate-500">
//                       {service.category?.name ||
//                         service.categoryName ||
//                         "Service"}
//                     </p>
//                   </div>

//                   <div className="flex items-center gap-3">
//                     <span
//                       className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                         service.visibility === "Visible"
//                           ? "bg-green-100 text-green-700"
//                           : "bg-orange-100 text-orange-700"
//                       }`}
//                     >
//                       {service.visibility || "Unknown"}
//                     </span>

//                     <span className="font-bold text-blue-950">
//                       ₹{service.price ?? "—"}
//                     </span>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </section>

//         {/* Provider Information */}
//         <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="flex flex-wrap items-center justify-between gap-3">
//             <h2 className="text-xl font-bold text-slate-900">
//               Provider Information
//             </h2>

//             <Link
//               to="/provider/profile"
//               className="text-sm font-bold text-orange-600 hover:text-orange-700"
//             >
//               Edit Profile
//             </Link>
//           </div>

//           <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
//             <InfoItem label="Provider Name" value={provider.name} />
//             <InfoItem label="Email Address" value={provider.email} />
//             <InfoItem label="Phone Number" value={provider.phone} />
//             <InfoItem
//               label="Account Status"
//               value={provider.accountStatus}
//             />
//             <InfoItem
//               label="Experience"
//               value={
//                 provider.experience !== undefined
//                   ? `${provider.experience} years`
//                   : "Not available"
//               }
//             />
//             <InfoItem
//               label="Working Days"
//               value={
//                 provider.workingDays?.length
//                   ? provider.workingDays.join(", ")
//                   : "Not available"
//               }
//             />
//           </div>
//         </section>
//       </main>
//     </div>
//   );
// }

// function ActionCard({
//   icon,
//   title,
//   description,
//   button,
//   orange,
//   onClick,
// }) {
//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//       <div
//         className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${
//           orange
//             ? "bg-orange-100"
//             : "bg-blue-100"
//         }`}
//       >
//         {icon}
//       </div>

//       <h3 className="text-lg font-bold text-slate-900">
//         {title}
//       </h3>

//       <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
//         {description}
//       </p>

//       <button
//         onClick={onClick}
//         className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${
//           orange
//             ? "bg-orange-500 hover:bg-orange-600"
//             : "bg-blue-950 hover:bg-blue-800"
//         }`}
//       >
//         {button}
//       </button>
//     </div>
//   );
// }

// function InfoItem({ label, value }) {
//   return (
//     <div>
//       <p className="text-sm text-slate-500">{label}</p>
//       <p className="mt-1 break-words font-semibold text-slate-900">
//         {value || "Not available"}
//       </p>
//     </div>
//   );
// }

// export default ProviderDashboard;
