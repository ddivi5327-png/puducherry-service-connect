
// import { useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// function ProviderDetails() {
//   const { providerId } = useParams();

//   const [provider, setProvider] = useState(null);
//   const [services, setServices] = useState([]);
//   const [ratingSummary, setRatingSummary] = useState({
//     averageRating: 0,
//     totalReviews: 0,
//     ratingDistribution: {},
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchProviderDetails = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await fetch(
//           `${API_BASE_URL}/api/providers/${providerId}`
//         );

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(
//             data.message || "Unable to load provider details."
//           );
//         }

//         const providerData = data.provider || data.data?.provider || data;
        
//         setProvider(providerData);
//         setServices(data.services || data.data?.services || []);
//         setRatingSummary(
//           data.ratingSummary ||
//             data.data?.ratingSummary || {
//               averageRating: 0,
//               totalReviews: 0,
//               ratingDistribution: {},
//             }
//         );
//       } catch (err) {
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (providerId) {
//       fetchProviderDetails();
//     }
//   }, [providerId]);

//   const averageRating = Number(
//     ratingSummary.averageRating || 0
//   ).toFixed(1);

//   const totalReviews = ratingSummary.totalReviews || 0;

//   const workingDays = Array.isArray(provider?.workingDays)
//     ? provider.workingDays.join(", ")
//     : provider?.workingDays || "Not provided";

//   const workingHours = provider?.workingHours
//     ? `${provider.workingHours.start || ""} - ${
//         provider.workingHours.end || ""
//       }`
//     : "Not provided";

//   const isAvailable =
//     provider?.availabilityStatus?.toLowerCase() === "available";

//   if (loading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF7ED]">
//         <div className="text-center">
//           <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
//           <p className="mt-4 text-sm font-medium text-slate-600">
//             Loading provider details...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (error || !provider) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF7ED] px-4">
//         <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
//           <h2 className="text-xl font-bold text-slate-900">
//             Provider not found
//           </h2>
//           <p className="mt-2 text-sm text-slate-500">
//             {error || "We could not find this provider."}
//           </p>
//           <Link
//             to="/services"
//             className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
//           >
//             Browse Services
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#FFF7ED]">
//       {/* Header */}
//       <header className="border-b border-orange-100 bg-white">
//         <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
//           <Link
//             to="/"
//             className="text-xl font-extrabold tracking-tight text-blue-950"
//           >
//             NEIGHBOURHOOD
//             <span className="ml-1 text-orange-500">NETWORK</span>
//           </Link>

//           <Link
//             to="/services"
//             className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             Browse Services
//           </Link>
//         </div>
//       </header>

//       <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
//         {/* Breadcrumb */}
//         <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
//           <Link to="/" className="hover:text-blue-600">
//             Home
//           </Link>
//           <span>/</span>
//           <Link to="/services" className="hover:text-blue-600">
//             Services
//           </Link>
//           <span>/</span>
//           <span className="font-medium text-slate-800">
//             Provider Details
//           </span>
//         </div>

//         {/* Provider Profile */}
//         <section className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
//           <div className="h-2 bg-gradient-to-r from-blue-950 via-blue-600 to-orange-500" />

//           <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
//             <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-50 text-3xl font-bold text-blue-700">
//               {provider.profileImage ? (
//                 <img
//                   src={
//                     provider.profileImage.startsWith("http")
//                       ? provider.profileImage
//                       : `${API_BASE_URL}${provider.profileImage}`
//                   }
//                   alt={provider.name}
//                   className="h-full w-full object-cover"
//                 />
//               ) : (
//                 provider.name?.charAt(0)?.toUpperCase() || "P"
//               )}
//             </div>

//             <div className="min-w-0 flex-1">
//               <div className="flex flex-wrap items-center gap-3">
//                 <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
//                   {provider.name}
//                 </h1>

//                 <span
//                   className={`rounded-full px-3 py-1 text-xs font-bold ${
//                     isAvailable
//                       ? "bg-green-100 text-green-700"
//                       : "bg-orange-100 text-orange-700"
//                   }`}
//                 >
//                   {provider.availabilityStatus || "Status not provided"}
//                 </span>
//               </div>

//               <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
//                 {provider.description ||
//                   "Professional local service provider."}
//               </p>

//               <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-600">
//                 <span>
//                   <strong className="text-slate-900">
//                     {provider.experience ?? 0}
//                   </strong>{" "}
//                   years experience
//                 </span>

//                 <span>
//                   <strong className="text-orange-500">★</strong>{" "}
//                   <strong className="text-slate-900">
//                     {averageRating}
//                   </strong>{" "}
//                   ({totalReviews} reviews)
//                 </span>

//                 <span>
//                   <strong className="text-slate-900">
//                     {services.length}
//                   </strong>{" "}
//                   services
//                 </span>
//               </div>
//             </div>

//             {provider.phone && (
//               <a
//                 href={`tel:${provider.phone}`}
//                 className="inline-flex shrink-0 items-center justify-center rounded-xl bg-orange-500 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-orange-600"
//               >
//                 Call Provider
//               </a>
//             )}
//           </div>
//         </section>

//         {/* Information and Rating */}
//         <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
//           <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm lg:col-span-2">
//             <h2 className="text-lg font-bold text-slate-900">
//               Provider Information
//             </h2>

//             <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
//               <InfoItem
//                 label="Experience"
//                 value={`${provider.experience ?? 0} years`}
//               />

//               <InfoItem
//                 label="Working Days"
//                 value={workingDays}
//               />

//               <InfoItem
//                 label="Working Hours"
//                 value={workingHours}
//               />

//               <InfoItem
//                 label="Availability"
//                 value={provider.availabilityStatus || "Not provided"}
//               />
//             </div>
//           </section>

//           <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
//             <h2 className="text-lg font-bold text-slate-900">
//               Customer Rating
//             </h2>

//             <div className="mt-5 text-center">
//               <p className="text-5xl font-extrabold text-slate-900">
//                 {averageRating}
//               </p>

//               <p className="mt-2 text-xl tracking-widest text-orange-500">
//                 ★★★★★
//               </p>

//               <p className="mt-2 text-sm text-slate-500">
//                 Based on {totalReviews} customer reviews
//               </p>
//             </div>

//             <div className="mt-6 space-y-3">
//               {[5, 4, 3, 2, 1].map((star) => {
//                 const count =
//                   ratingSummary.ratingDistribution?.[star] || 0;

//                 const percentage =
//                   totalReviews > 0
//                     ? (count / totalReviews) * 100
//                     : 0;

//                 return (
//                   <div
//                     key={star}
//                     className="flex items-center gap-3 text-sm"
//                   >
//                     <span className="w-8 text-slate-600">
//                       {star} ★
//                     </span>

//                     <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
//                       <div
//                         className="h-full rounded-full bg-orange-400"
//                         style={{ width: `${percentage}%` }}
//                       />
//                     </div>

//                     <span className="w-6 text-right text-slate-500">
//                       {count}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>
//           </section>
//         </div>

//         {/* Services */}
//         <section className="mt-8">
//           <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
//             <div>
//               <h2 className="text-2xl font-extrabold text-slate-900">
//                 Services Offered
//               </h2>
//               <p className="mt-1 text-sm text-slate-500">
//                 Explore the services provided by {provider.name}.
//               </p>
//             </div>

//             <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
//               {services.length} Services
//             </span>
//           </div>

//           {services.length === 0 ? (
//             <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
//               <h3 className="font-bold text-slate-800">
//                 No services available
//               </h3>
//               <p className="mt-2 text-sm text-slate-500">
//                 This provider has not added any visible services yet.
//               </p>
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
//               {services.map((service) => (
//                 <div
//                   key={service._id}
//                   className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
//                 >
//                   <div className="flex h-36 items-center justify-center bg-gradient-to-br from-blue-50 to-orange-50">
//                     {service.images?.length > 0 ? (
//                       <img
//                         src={
//                           service.images[0].url?.startsWith("http")
//                             ? service.images[0].url
//                             : `${API_BASE_URL}${service.images[0].url}`
//                         }
//                         alt={service.serviceName}
//                         className="h-full w-full object-cover"
//                       />
//                     ) : (
//                       <span className="text-4xl text-blue-300">
//                         ◆
//                       </span>
//                     )}
//                   </div>

//                   <div className="p-5">
//                     <p className="text-xs font-bold uppercase tracking-wide text-orange-600">
//                       {service.category?.name || "Service"}
//                     </p>

//                     <h3 className="mt-2 text-lg font-bold text-slate-900">
//                       {service.serviceName}
//                     </h3>

//                     <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
//                       {service.description ||
//                         "Contact the provider for more information."}
//                     </p>

//                     <div className="mt-4 flex items-center justify-between gap-3">
//                       <p className="font-bold text-blue-900">
//                         {service.price != null
//                           ? `₹${service.price}`
//                           : "Contact for price"}
//                       </p>

//                       <Link
//                         to={`/services/${service._id}`}
//                         className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
//                       >
//                         View Service
//                       </Link>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </section>

//         {/* Contact Section */}
//         {provider.phone && (
//           <section className="mt-8 flex flex-col items-center justify-between gap-5 rounded-2xl bg-blue-950 p-7 text-center sm:flex-row sm:text-left">
//             <div>
//               <h2 className="text-xl font-bold text-white">
//                 Need a service?
//               </h2>
//               <p className="mt-2 text-sm text-blue-100">
//                 Contact {provider.name} directly for service details.
//               </p>
//             </div>

//             <a
//               href={`tel:${provider.phone}`}
//               className="rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
//             >
//               Call {provider.phone}
//             </a>
//           </section>
//         )}
//       </main>

//       <footer className="mt-12 border-t border-orange-100 bg-white px-4 py-6 text-center text-sm text-slate-500">
//         © {new Date().getFullYear()} 

//       </footer>
//     </div>
//   );
// }

// function InfoItem({ label, value }) {
//   return (
//     <div className="rounded-xl bg-slate-50 p-4">
//       <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
//         {label}
//       </p>
//       <p className="mt-2 font-bold text-slate-900">
//         {value || "Not provided"}
//       </p>
//     </div>
//   );
// }

// export default ProviderDetails;














import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const CATEGORY_IMAGES = {
  "electrical services":
    "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80",
  "plumbing services":
    "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",
  plumbing:
    "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",
  "painting services":
    "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80",
  "home building":
    "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80",
  "cooking services":
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",
  "tree cutting":
    "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80",
  "tiles work":
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
};

const DEFAULT_SERVICE_IMAGE =
  "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80";

function getCategoryImage(service) {
  const categoryName =
    typeof service?.category === "object"
      ? service.category?.name?.trim().toLowerCase()
      : "";

  return CATEGORY_IMAGES[categoryName] || DEFAULT_SERVICE_IMAGE;
}

function getServiceImage(service) {
  const imageUrl = service.images?.[0]?.url;

  if (!imageUrl) {
    return getCategoryImage(service);
  }

  return imageUrl.startsWith("http")
    ? imageUrl
    : `${API_BASE_URL}${imageUrl}`;
}

function ProviderDetails() {
  const { providerId } = useParams();

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);

  const [ratingSummary, setRatingSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: {},
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProviderDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/providers/${providerId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load provider details."
          );
        }

        const providerData =
          data.provider || data.data?.provider || data;

        setProvider(providerData);

        setServices(
          data.services || data.data?.services || []
        );

        setRatingSummary(
          data.ratingSummary ||
            data.data?.ratingSummary || {
              averageRating: 0,
              totalReviews: 0,
              ratingDistribution: {},
            }
        );
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (providerId) {
      fetchProviderDetails();
    }
  }, [providerId]);

  const averageRating = Number(
    ratingSummary.averageRating || 0
  ).toFixed(1);

  const totalReviews = ratingSummary.totalReviews || 0;

  const workingDays = Array.isArray(provider?.workingDays)
    ? provider.workingDays.join(", ")
    : provider?.workingDays || "Not provided";

  const workingHours = provider?.workingHours
    ? `${provider.workingHours.start || ""} - ${
        provider.workingHours.end || ""
      }`
    : "Not provided";

  const isAvailable =
    provider?.availabilityStatus?.toLowerCase() === "available";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF7ED]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading provider details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF7ED] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Provider not found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "We could not find this provider."}
          </p>

          <Link
            to="/services"
            className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF7ED]">
      {/* Header */}
      <header className="border-b border-orange-100 bg-white">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="text-xl font-extrabold tracking-tight text-blue-950"
          >
            NEIGHBOURHOOD
            <span className="ml-1 text-orange-500">NETWORK</span>
          </Link>

          <Link
            to="/services"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse Services
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>

          <span>/</span>

          <Link to="/services" className="hover:text-blue-600">
            Services
          </Link>

          <span>/</span>

          <span className="font-medium text-slate-800">
            Provider Details
          </span>
        </div>

        {/* Provider Profile */}
        <section className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
          <div className="h-2 bg-gradient-to-r from-blue-950 via-blue-600 to-orange-500" />

          <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:p-8">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-50 text-3xl font-bold text-blue-700">
              {provider.profileImage ? (
                <img
                  src={
                    provider.profileImage.startsWith("http")
                      ? provider.profileImage
                      : `${API_BASE_URL}${provider.profileImage}`
                  }
                  alt={provider.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                provider.name?.charAt(0)?.toUpperCase() || "P"
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {provider.name}
                </h1>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    isAvailable
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {provider.availabilityStatus || "Status not provided"}
                </span>
              </div>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                {provider.description ||
                  "Professional local service provider."}
              </p>

              <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-600">
                <span>
                  <strong className="text-slate-900">
                    {provider.experience ?? 0}
                  </strong>{" "}
                  years experience
                </span>

                <span>
                  <strong className="text-orange-500">★</strong>{" "}
                  <strong className="text-slate-900">
                    {averageRating}
                  </strong>{" "}
                  ({totalReviews} reviews)
                </span>

                <span>
                  <strong className="text-slate-900">
                    {services.length}
                  </strong>{" "}
                  services
                </span>
              </div>
            </div>

            {provider.phone && (
              <a
                href={`tel:${provider.phone}`}
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-orange-500 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-orange-600"
              >
                Call Provider
              </a>
            )}
          </div>
        </section>

        {/* Information and Rating */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900">
              Provider Information
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <InfoItem
                label="Experience"
                value={`${provider.experience ?? 0} years`}
              />

              <InfoItem
                label="Working Days"
                value={workingDays}
              />

              <InfoItem
                label="Working Hours"
                value={workingHours}
              />

              <InfoItem
                label="Availability"
                value={provider.availabilityStatus || "Not provided"}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Customer Rating
            </h2>

            <div className="mt-5 text-center">
              <p className="text-5xl font-extrabold text-slate-900">
                {averageRating}
              </p>

              <p className="mt-2 text-xl tracking-widest text-orange-500">
                ★★★★★
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Based on {totalReviews} customer reviews
              </p>
            </div>

            <div className="mt-6 space-y-3">
              {[5, 4, 3, 2, 1].map((star) => {
                const count =
                  ratingSummary.ratingDistribution?.[star] || 0;

                const percentage =
                  totalReviews > 0
                    ? (count / totalReviews) * 100
                    : 0;

                return (
                  <div
                    key={star}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="w-8 text-slate-600">
                      {star} ★
                    </span>

                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-orange-400"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <span className="w-6 text-right text-slate-500">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Services */}
        <section className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Services Offered
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Explore the services provided by {provider.name}.
              </p>
            </div>

            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
              {services.length} Services
            </span>
          </div>

          {services.length === 0 ? (
            <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
              <h3 className="font-bold text-slate-800">
                No services available
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                This provider has not added any visible services yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service._id}
                  className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Service Image with Category Fallback */}
                  <div className="h-36 overflow-hidden bg-orange-50">
                    <img
                      src={getServiceImage(service)}
                      alt={service.serviceName}
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src =
                          getCategoryImage(service);
                      }}
                    />
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-orange-600">
                      {service.category?.name || "Service"}
                    </p>

                    <h3 className="mt-2 text-lg font-bold text-slate-900">
                      {service.serviceName}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                      {service.description ||
                        "Contact the provider for more information."}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="font-bold text-blue-900">
                        {service.price != null
                          ? `₹${service.price}`
                          : "Contact for price"}
                      </p>

                      <Link
                        to={`/services/${service._id}`}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        View Service
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Contact Section */}
        {provider.phone && (
          <section className="mt-8 flex flex-col items-center justify-between gap-5 rounded-2xl bg-blue-950 p-7 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="text-xl font-bold text-white">
                Need a service?
              </h2>

              <p className="mt-2 text-sm text-blue-100">
                Contact {provider.name} directly for service details.
              </p>
            </div>

            <a
              href={`tel:${provider.phone}`}
              className="rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
            >
              Call {provider.phone}
            </a>
          </section>
        )}
      </main>

      <footer className="mt-12 border-t border-orange-100 bg-white px-4 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()}  Service Connect
      </footer>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <p className="mt-2 font-bold text-slate-900">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default ProviderDetails;


