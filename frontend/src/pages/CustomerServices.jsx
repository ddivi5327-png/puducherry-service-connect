
// import { useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const ITEMS_PER_PAGE = 9;

// const FALLBACK_CATEGORIES = [
//   "Electrical Services",
//   "Plumbing",
//   "Home Building",
//   "Cooking Services",
//   "Tree Cutting",
//   "Tiles Work",
// ];

// function getList(data, key) {
//   return Array.isArray(data?.[key]) ? data[key] : [];
// }

// function getImageUrl(service) {
//   const images = service?.images || [];
//   const image = images.find((item) => item.isMain) || images[0];

//   if (!image?.imageUrl) return null;

//   if (image.imageUrl.startsWith("http")) {
//     return image.imageUrl;
//   }

//   return `${API_BASE_URL}${image.imageUrl.startsWith("/") ? "" : "/"}${image.imageUrl}`;
// }

// function formatPrice(price) {
//   if (price === null || price === undefined || price === "") {
//     return "Contact for price";
//   }

//   const amount = Number(price);

//   if (!Number.isFinite(amount)) {
//     return "Contact for price";
//   }

//   return `₹${amount.toLocaleString("en-IN")}`;
// }

// function CustomerServices() {
//   const [services, setServices] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [areas, setAreas] = useState([]);

//   const [searchInput, setSearchInput] = useState("");
//   const [category, setCategory] = useState("");
//   const [area, setArea] = useState("");
//   const [minPrice, setMinPrice] = useState("");
//   const [maxPrice, setMaxPrice] = useState("");
//   const [sort, setSort] = useState("newest");

//   const [appliedFilters, setAppliedFilters] = useState({
//     search: "",
//     category: "",
//     area: "",
//     minPrice: "",
//     maxPrice: "",
//     sort: "newest",
//   });

//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalServices, setTotalServices] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [retryCount, setRetryCount] = useState(0);

//   // Fetch categories and areas
//   useEffect(() => {
//     const fetchOptions = async () => {
//       try {
//         const [categoryResponse, areaResponse] = await Promise.all([
//           fetch(`${API_BASE_URL}/api/categories`),
//           fetch(`${API_BASE_URL}/api/areas`),
//         ]);

//         const categoryData = await categoryResponse.json();
//         const areaData = await areaResponse.json();

//         if (categoryResponse.ok) {
//           setCategories(getList(categoryData, "categories"));
//         }

//         if (areaResponse.ok) {
//           setAreas(getList(areaData, "areas"));
//         }
//       } catch (err) {
//         console.error("Failed to load categories and areas:", err);
//       }
//     };

//     fetchOptions();
//   }, []);

//   // Fetch services
//   useEffect(() => {
//     const fetchServices = async () => {
//       setLoading(true);
//       setError("");

//       try {
//         const params = new URLSearchParams();

//         if (appliedFilters.search.trim()) {
//           params.set("search", appliedFilters.search.trim());
//         }

//         if (appliedFilters.category) {
//           params.set("category", appliedFilters.category);
//         }

//         if (appliedFilters.area) {
//           params.set("area", appliedFilters.area);
//         }

//         const min = appliedFilters.minPrice;
//         const max = appliedFilters.maxPrice;

//         if (min !== undefined && min !== null && String(min).trim() !== "") {
//           const minValue = Number(min);

//           if (!Number.isFinite(minValue) || minValue < 0) {
//             throw new Error("Please enter a valid minimum price.");
//           }

//           params.set("minPrice", String(minValue));
//         }

//         if (max !== undefined && max !== null && String(max).trim() !== "") {
//           const maxValue = Number(max);

//           if (!Number.isFinite(maxValue) || maxValue < 0) {
//             throw new Error("Please enter a valid maximum price.");
//           }

//           params.set("maxPrice", String(maxValue));
//         }

//         params.set("sort", appliedFilters.sort || "newest");
//         params.set("page", String(currentPage));
//         params.set("limit", String(ITEMS_PER_PAGE));

//         const response = await fetch(
//           `${API_BASE_URL}/api/services?${params.toString()}`
//         );

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data.message || "Unable to load services.");
//         }

//         const serviceList = getList(data, "services");

//         setServices(serviceList);

//         const pagination = data.pagination || {};

//         setTotalServices(pagination.totalServices ?? serviceList.length);
//         setTotalPages(Math.max(1, pagination.totalPages ?? 1));
//       } catch (err) {
//         setServices([]);
//         setTotalServices(0);
//         setTotalPages(1);
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServices();
//   }, [appliedFilters, currentPage, retryCount]);

//   const categoryOptions = useMemo(() => {
//     if (categories.length > 0) return categories;

//     return FALLBACK_CATEGORIES.map((name) => ({ name }));
//   }, [categories]);

//   // Search
//   const handleSearch = (event) => {
//     event.preventDefault();

//     setAppliedFilters((previous) => ({
//       ...previous,
//       search: searchInput.trim(),
//     }));

//     setCurrentPage(1);
//   };

//   // Apply filters
//   const handleFilterSubmit = (event) => {
//     event.preventDefault();

//     const min = minPrice.trim();
//     const max = maxPrice.trim();

//     if (min !== "" && (!Number.isFinite(Number(min)) || Number(min) < 0)) {
//       setError("Please enter a valid minimum price.");
//       return;
//     }

//     if (max !== "" && (!Number.isFinite(Number(max)) || Number(max) < 0)) {
//       setError("Please enter a valid maximum price.");
//       return;
//     }

//     if (min !== "" && max !== "" && Number(min) > Number(max)) {
//       setError("Minimum price cannot be greater than maximum price.");
//       return;
//     }

//     setError("");

//     setAppliedFilters({
//       search: searchInput.trim(),
//       category,
//       area,
//       minPrice: min,
//       maxPrice: max,
//       sort,
//     });

//     setCurrentPage(1);
//   };

//   // Clear filters
//   const handleClearAll = () => {
//     setSearchInput("");
//     setCategory("");
//     setArea("");
//     setMinPrice("");
//     setMaxPrice("");
//     setSort("newest");

//     setAppliedFilters({
//       search: "",
//       category: "",
//       area: "",
//       minPrice: "",
//       maxPrice: "",
//       sort: "newest",
//     });

//     setCurrentPage(1);
//     setError("");
//   };

//   return (
//     <main className="min-h-screen w-full bg-[#FFF7ED] text-slate-800">
//       <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">

//         {/* Page Heading */}
//         <section className="mb-7">
//           <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
//             Neighbourhood Network
//           </p>

//           <h1 className="text-2xl font-extrabold leading-tight text-[#172554] sm:text-3xl lg:text-4xl">
//             Browse services offered by local providers in Puducherry.
//           </h1>
//         </section>

//         {/* Search */}
//         <form
//           onSubmit={handleSearch}
//           className="mb-6 flex w-full flex-col gap-3 sm:flex-row"
//         >
//           <input
//             type="search"
//             value={searchInput}
//             onChange={(event) => setSearchInput(event.target.value)}
//             placeholder="Search for a service..."
//             className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
//           />

//           <button
//             type="submit"
//             className="rounded-xl bg-[#172554] px-8 py-3.5 font-semibold text-white transition hover:bg-blue-800"
//           >
//             Search
//           </button>
//         </form>

//         {/* Filters */}
//         <section className="mb-10 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
//           <h2 className="text-lg font-bold text-[#172554] sm:text-xl">
//             Choose filters to find the right service.
//           </h2>

//           <p className="mt-1 mb-5 text-sm text-slate-500">
//             Refine your search by category, area and price.
//           </p>

//           <form onSubmit={handleFilterSubmit}>
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Service Category
//                 </label>

//                 <select
//                   value={category}
//                   onChange={(event) => setCategory(event.target.value)}
//                   className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 >
//                   <option value="">All Categories</option>

//                   {categoryOptions.map((item, index) => (
//                     <option
//                       key={item._id || item.name || index}
//                       value={item._id || ""}
//                     >
//                       {item.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Puducherry Area
//                 </label>

//                 <select
//                   value={area}
//                   onChange={(event) => setArea(event.target.value)}
//                   className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 >
//                   <option value="">All Areas</option>

//                   {areas.map((item) => (
//                     <option key={item._id} value={item.name}>
//                       {item.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Minimum Price (₹)
//                 </label>

//                 <input
//                   type="number"
//                   min="0"
//                   value={minPrice}
//                   onChange={(event) => setMinPrice(event.target.value)}
//                   placeholder="Enter minimum price"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 />
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Maximum Price (₹)
//                 </label>

//                 <input
//                   type="number"
//                   min="0"
//                   value={maxPrice}
//                   onChange={(event) => setMaxPrice(event.target.value)}
//                   placeholder="Enter maximum price"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 />
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Sort By
//                 </label>

//                 <select
//                   value={sort}
//                   onChange={(event) => setSort(event.target.value)}
//                   className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 >
//                   <option value="newest">Recently Added</option>
//                   <option value="price-low">Price: Low to High</option>
//                   <option value="price-high">Price: High to Low</option>
//                   <option value="highest-rated">Highest Rated</option>
//                   <option value="most-reviewed">Most Reviewed</option>
//                 </select>
//               </div>
//             </div>

//             <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
//               <button
//                 type="button"
//                 onClick={handleClearAll}
//                 className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
//               >
//                 Clear All
//               </button>

//               <button
//                 type="submit"
//                 className="rounded-xl bg-[#F97316] px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
//               >
//                 Find Services
//               </button>
//             </div>
//           </form>
//         </section>

//         {/* Available Services */}
//         <section>
//           <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
//             <div>
//               <h2 className="text-2xl font-extrabold text-[#172554] sm:text-3xl">
//                 Available Services
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Find local services in your neighbourhood.
//               </p>
//             </div>

//             {!loading && (
//               <p className="text-sm font-semibold text-slate-600">
//                 {totalServices} services found
//               </p>
//             )}
//           </div>

//           {/* Error */}
//           {error && (
//             <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
//               <p className="text-sm text-red-700">{error}</p>

//               <button
//                 type="button"
//                 onClick={() => setRetryCount((count) => count + 1)}
//                 className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
//               >
//                 Try Again
//               </button>
//             </div>
//           )}

//           {/* Loading */}
//           {loading ? (
//             <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//               {Array.from({ length: 8 }).map((_, index) => (
//                 <div
//                   key={index}
//                   className="animate-pulse overflow-hidden rounded-2xl border border-orange-100 bg-white"
//                 >
//                   <div className="h-40 bg-slate-200" />
//                   <div className="space-y-3 p-5">
//                     <div className="h-4 w-1/3 rounded bg-slate-200" />
//                     <div className="h-5 w-3/4 rounded bg-slate-200" />
//                     <div className="h-4 w-1/2 rounded bg-slate-200" />
//                     <div className="h-10 rounded bg-slate-200" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : services.length === 0 ? (
//             <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
//               <h3 className="text-xl font-bold text-[#172554]">
//                 No services found
//               </h3>

//               <p className="mt-2 text-sm text-slate-500">
//                 Try changing your search or filters.
//               </p>

//               <button
//                 type="button"
//                 onClick={handleClearAll}
//                 className="mt-5 rounded-xl bg-[#172554] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
//               >
//                 Clear Filters
//               </button>
//             </div>
//           ) : (
//             <>
//               {/* Service Cards */}
//               <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//                 {services.map((service) => {
//                   const serviceId = service._id;
//                   const image = getImageUrl(service);
//                   const rating = Number(service.averageRating) || 0;
//                   const reviews = Number(service.totalReviews) || 0;

//                   const availability =
//                     service.provider?.availabilityStatus ||
//                     service.availabilityStatus ||
//                     "Availability not specified";

//                   const isAvailable =
//                     availability.toLowerCase() === "available";

//                   return (
//                     <article
//                       key={serviceId}
//                       className="group flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
//                     >
//                       {/* Image with category and availability */}
//                       <div className="relative h-40 overflow-hidden bg-orange-50">
//                         {image ? (
//                           <img
//                             src={image}
//                             alt={service.serviceName}
//                             className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
//                             onError={(event) => {
//                               event.currentTarget.style.display = "none";
//                             }}
//                           />
//                         ) : (
//                           <div className="flex h-full items-center justify-center">
//                             <span className="text-sm font-medium text-slate-400">
//                               Service Image
//                             </span>
//                           </div>
//                         )}

//                         {/* Category - top left */}
//                         <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#172554] shadow-sm">
//                           {service.category?.name || "General Service"}
//                         </span>

//                         {/* Availability - bottom left */}
//                         <span
//                           className={`absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
//                             isAvailable
//                               ? "bg-green-600 text-white"
//                               : "bg-white text-slate-700"
//                           }`}
//                         >
//                           {availability}
//                         </span>
//                       </div>

//                       {/* Card Content */}
//                       <div className="flex flex-1 flex-col p-5">
//                         <h3 className="line-clamp-2 min-h-[48px] text-lg font-bold text-[#172554]">
//                           {service.serviceName}
//                         </h3>

//                         {/* Price left, rating and reviews right */}
//                         <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
//                           <div className="min-w-0">
//                             <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//                               Price
//                             </p>

//                             <p className="mt-1 break-words text-lg font-extrabold text-orange-600">
//                               {formatPrice(service.price)}
//                             </p>
//                           </div>

//                           <div className="shrink-0 text-right">
//                             <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//                               Rating
//                             </p>

//                             <p className="mt-1 flex items-center justify-end gap-1 text-sm font-bold text-slate-800">
//                               <span className="text-lg text-amber-500">★</span>
//                               {rating > 0 ? rating.toFixed(1) : "New"}
//                             </p>

//                             <p className="text-xs text-slate-500">
//                               {reviews} {reviews === 1 ? "review" : "reviews"}
//                             </p>
//                           </div>
//                         </div>

//                         {/* Details Button */}
//                         <Link
//                           to={`/services/${serviceId}`}
//                           className="mt-auto mt-5 block rounded-xl bg-[#172554] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-800"
//                         >
//                           View Service Details
//                         </Link>
//                       </div>
//                     </article>
//                   );
//                 })}
//               </div>

//               {/* Pagination */}
//               {totalPages > 1 && (
//                 <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
//                   <button
//                     type="button"
//                     disabled={currentPage === 1}
//                     onClick={() =>
//                       setCurrentPage((page) => Math.max(1, page - 1))
//                     }
//                     className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
//                   >
//                     Previous
//                   </button>

//                   <span className="px-3 text-sm font-semibold text-slate-600">
//                     Page {currentPage} of {totalPages}
//                   </span>

//                   <button
//                     type="button"
//                     disabled={currentPage >= totalPages}
//                     onClick={() =>
//                       setCurrentPage((page) =>
//                         Math.min(totalPages, page + 1)
//                       )
//                     }
//                     className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
//                   >
//                     Next
//                   </button>
//                 </div>
//               )}
//             </>
//           )}
//         </section>

//         {/* Footer */}
//         <footer className="mt-16 border-t border-orange-200 py-5 text-center">
//           <p className="text-sm font-semibold text-[#172554]">
//             Neighbourhood Network
//           </p>

//           <p className="mt-1 text-xs text-slate-500">
//             Connecting Puducherry with local service providers.
//           </p>
//         </footer>
//       </div>
//     </main>
//   );
// }

// export default CustomerServices;








// import { useEffect, useMemo, useState } from "react";
// import { Link } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const ITEMS_PER_PAGE = 9;

// const FALLBACK_CATEGORIES = [
//   "Electrical Services",
//   "Plumbing Services",
//   "Painting Services",
//   "Home Building",
//   "Cooking Services",
//   "Tree Cutting",
//   "Tiles Work",
// ];

// // Profession-specific default images
// const CATEGORY_IMAGES = {
//   "electrical services":
//     "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80",

//   "plumbing services":
//     "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",

//   plumbing:
//     "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80",

//   "painting services":
//     "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80",

//   "home building":
//     "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80",

//   "cooking services":
//     "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",

//   "tree cutting":
//     "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80",

//   "tiles work":
//     "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
// };

// const DEFAULT_SERVICE_IMAGE =
//   "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80";

// function getList(data, key) {
//   return Array.isArray(data?.[key]) ? data[key] : [];
// }

// // Always use the category image on Customer Services.
// function getCategoryImage(service) {
//   const categoryName =
//     typeof service?.category === "object"
//       ? service.category?.name?.trim().toLowerCase()
//       : "";

//   return CATEGORY_IMAGES[categoryName] || DEFAULT_SERVICE_IMAGE;
// }

// function formatPrice(price) {
//   if (price === null || price === undefined || price === "") {
//     return "Contact for price";
//   }

//   const amount = Number(price);

//   if (!Number.isFinite(amount)) {
//     return "Contact for price";
//   }

//   return `₹${amount.toLocaleString("en-IN")}`;
// }

// function CustomerServices() {
//   const [services, setServices] = useState([]);
//   const [categories, setCategories] = useState([]);
//   const [areas, setAreas] = useState([]);

//   const [searchInput, setSearchInput] = useState("");
//   const [category, setCategory] = useState("");
//   const [area, setArea] = useState("");
//   const [minPrice, setMinPrice] = useState("");
//   const [maxPrice, setMaxPrice] = useState("");
//   const [sort, setSort] = useState("newest");

//   const [appliedFilters, setAppliedFilters] = useState({
//     search: "",
//     category: "",
//     area: "",
//     minPrice: "",
//     maxPrice: "",
//     sort: "newest",
//   });

//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalServices, setTotalServices] = useState(0);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [retryCount, setRetryCount] = useState(0);

//   // Fetch categories and areas
//   useEffect(() => {
//     const fetchOptions = async () => {
//       try {
//         const [categoryResponse, areaResponse] = await Promise.all([
//           fetch(`${API_BASE_URL}/api/categories`),
//           fetch(`${API_BASE_URL}/api/areas`),
//         ]);

//         const categoryData = await categoryResponse.json();
//         const areaData = await areaResponse.json();

//         if (categoryResponse.ok) {
//           setCategories(getList(categoryData, "categories"));
//         }

//         if (areaResponse.ok) {
//           setAreas(getList(areaData, "areas"));
//         }
//       } catch (err) {
//         console.error("Failed to load categories and areas:", err);
//       }
//     };

//     fetchOptions();
//   }, []);

//   // Fetch services
//   useEffect(() => {
//     const fetchServices = async () => {
//       setLoading(true);
//       setError("");

//       try {
//         const params = new URLSearchParams();

//         if (appliedFilters.search.trim()) {
//           params.set("search", appliedFilters.search.trim());
//         }

//         if (appliedFilters.category) {
//           params.set("category", appliedFilters.category);
//         }

//         if (appliedFilters.area) {
//           params.set("area", appliedFilters.area);
//         }

//         const min = appliedFilters.minPrice;
//         const max = appliedFilters.maxPrice;

//         if (min !== undefined && min !== null && String(min).trim() !== "") {
//           const minValue = Number(min);

//           if (!Number.isFinite(minValue) || minValue < 0) {
//             throw new Error("Please enter a valid minimum price.");
//           }

//           params.set("minPrice", String(minValue));
//         }

//         if (max !== undefined && max !== null && String(max).trim() !== "") {
//           const maxValue = Number(max);

//           if (!Number.isFinite(maxValue) || maxValue < 0) {
//             throw new Error("Please enter a valid maximum price.");
//           }

//           params.set("maxPrice", String(maxValue));
//         }

//         params.set("sort", appliedFilters.sort || "newest");
//         params.set("page", String(currentPage));
//         params.set("limit", String(ITEMS_PER_PAGE));

//         const response = await fetch(
//           `${API_BASE_URL}/api/services?${params.toString()}`
//         );

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data.message || "Unable to load services.");
//         }

//         const serviceList = getList(data, "services");

//         setServices(serviceList);

//         const pagination = data.pagination || {};

//         setTotalServices(pagination.totalServices ?? serviceList.length);
//         setTotalPages(Math.max(1, pagination.totalPages ?? 1));
//       } catch (err) {
//         setServices([]);
//         setTotalServices(0);
//         setTotalPages(1);
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServices();
//   }, [appliedFilters, currentPage, retryCount]);

//   const categoryOptions = useMemo(() => {
//     if (categories.length > 0) return categories;

//     return FALLBACK_CATEGORIES.map((name) => ({ name }));
//   }, [categories]);

//   // Search
//   const handleSearch = (event) => {
//     event.preventDefault();

//     setAppliedFilters((previous) => ({
//       ...previous,
//       search: searchInput.trim(),
//     }));

//     setCurrentPage(1);
//   };

//   // Apply filters
//   const handleFilterSubmit = (event) => {
//     event.preventDefault();

//     const min = minPrice.trim();
//     const max = maxPrice.trim();

//     if (min !== "" && (!Number.isFinite(Number(min)) || Number(min) < 0)) {
//       setError("Please enter a valid minimum price.");
//       return;
//     }

//     if (max !== "" && (!Number.isFinite(Number(max)) || Number(max) < 0)) {
//       setError("Please enter a valid maximum price.");
//       return;
//     }

//     if (min !== "" && max !== "" && Number(min) > Number(max)) {
//       setError("Minimum price cannot be greater than maximum price.");
//       return;
//     }

//     setError("");

//     setAppliedFilters({
//       search: searchInput.trim(),
//       category,
//       area,
//       minPrice: min,
//       maxPrice: max,
//       sort,
//     });

//     setCurrentPage(1);
//   };

//   // Clear filters
//   const handleClearAll = () => {
//     setSearchInput("");
//     setCategory("");
//     setArea("");
//     setMinPrice("");
//     setMaxPrice("");
//     setSort("newest");

//     setAppliedFilters({
//       search: "",
//       category: "",
//       area: "",
//       minPrice: "",
//       maxPrice: "",
//       sort: "newest",
//     });

//     setCurrentPage(1);
//     setError("");
//   };

//   return (
//     <main className="min-h-screen w-full bg-[#FFF7ED] text-slate-800">
//       <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">

//         {/* Page Heading */}
//         <section className="mb-7">
//           <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
//             Neighbourhood Network
//           </p>

//           <h1 className="text-2xl font-extrabold leading-tight text-[#172554] sm:text-3xl lg:text-4xl">
//             Browse services offered by local providers in Puducherry.
//           </h1>
//         </section>

//         {/* Search */}
//         <form
//           onSubmit={handleSearch}
//           className="mb-6 flex w-full flex-col gap-3 sm:flex-row"
//         >
//           <input
//             type="search"
//             value={searchInput}
//             onChange={(event) => setSearchInput(event.target.value)}
//             placeholder="Search for a service..."
//             className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
//           />

//           <button
//             type="submit"
//             className="rounded-xl bg-[#172554] px-8 py-3.5 font-semibold text-white transition hover:bg-blue-800"
//           >
//             Search
//           </button>
//         </form>

//         {/* Filters */}
//         <section className="mb-10 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
//           <h2 className="text-lg font-bold text-[#172554] sm:text-xl">
//             Choose filters to find the right service.
//           </h2>

//           <p className="mt-1 mb-5 text-sm text-slate-500">
//             Refine your search by category, area and price.
//           </p>

//           <form onSubmit={handleFilterSubmit}>
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Service Category
//                 </label>

//                 <select
//                   value={category}
//                   onChange={(event) => setCategory(event.target.value)}
//                   className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 >
//                   <option value="">All Categories</option>

//                   {categoryOptions.map((item, index) => (
//                     <option
//                       key={item._id || item.name || index}
//                       value={item._id || ""}
//                     >
//                       {item.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Puducherry Area
//                 </label>

//                 <select
//                   value={area}
//                   onChange={(event) => setArea(event.target.value)}
//                   className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 >
//                   <option value="">All Areas</option>

//                   {areas.map((item) => (
//                     <option key={item._id} value={item.name}>
//                       {item.name}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Minimum Price (₹)
//                 </label>

//                 <input
//                   type="number"
//                   min="0"
//                   value={minPrice}
//                   onChange={(event) => setMinPrice(event.target.value)}
//                   placeholder="Enter minimum price"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 />
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Maximum Price (₹)
//                 </label>

//                 <input
//                   type="number"
//                   min="0"
//                   value={maxPrice}
//                   onChange={(event) => setMaxPrice(event.target.value)}
//                   placeholder="Enter maximum price"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 />
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Sort By
//                 </label>

//                 <select
//                   value={sort}
//                   onChange={(event) => setSort(event.target.value)}
//                   className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
//                 >
//                   <option value="newest">Recently Added</option>
//                   <option value="price-low">Price: Low to High</option>
//                   <option value="price-high">Price: High to Low</option>
//                   <option value="highest-rated">Highest Rated</option>
//                   <option value="most-reviewed">Most Reviewed</option>
//                 </select>
//               </div>
//             </div>

//             <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
//               <button
//                 type="button"
//                 onClick={handleClearAll}
//                 className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
//               >
//                 Clear All
//               </button>

//               <button
//                 type="submit"
//                 className="rounded-xl bg-[#F97316] px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
//               >
//                 Find Services
//               </button>
//             </div>
//           </form>
//         </section>

//         {/* Available Services */}
//         <section>
//           <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
//             <div>
//               <h2 className="text-2xl font-extrabold text-[#172554] sm:text-3xl">
//                 Available Services
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Find local services in your neighbourhood.
//               </p>
//             </div>

//             {!loading && (
//               <p className="text-sm font-semibold text-slate-600">
//                 {totalServices} services found
//               </p>
//             )}
//           </div>

//           {/* Error */}
//           {error && (
//             <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
//               <p className="text-sm text-red-700">{error}</p>

//               <button
//                 type="button"
//                 onClick={() => setRetryCount((count) => count + 1)}
//                 className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
//               >
//                 Try Again
//               </button>
//             </div>
//           )}

//           {/* Loading */}
//           {loading ? (
//             <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//               {Array.from({ length: 8 }).map((_, index) => (
//                 <div
//                   key={index}
//                   className="animate-pulse overflow-hidden rounded-2xl border border-orange-100 bg-white"
//                 >
//                   <div className="h-40 bg-slate-200" />
//                   <div className="space-y-3 p-5">
//                     <div className="h-4 w-1/3 rounded bg-slate-200" />
//                     <div className="h-5 w-3/4 rounded bg-slate-200" />
//                     <div className="h-4 w-1/2 rounded bg-slate-200" />
//                     <div className="h-10 rounded bg-slate-200" />
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : services.length === 0 ? (
//             <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
//               <h3 className="text-xl font-bold text-[#172554]">
//                 No services found
//               </h3>

//               <p className="mt-2 text-sm text-slate-500">
//                 Try changing your search or filters.
//               </p>

//               <button
//                 type="button"
//                 onClick={handleClearAll}
//                 className="mt-5 rounded-xl bg-[#172554] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
//               >
//                 Clear Filters
//               </button>
//             </div>
//           ) : (
//             <>
//               {/* Service Cards */}
//               <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//                 {services.map((service) => {
//                   const serviceId = service._id;

//                   // Always show category-specific image.
//                   const image =
//                     getCategoryImage(service) || DEFAULT_SERVICE_IMAGE;

//                   const rating = Number(service.averageRating) || 0;
//                   const reviews = Number(service.totalReviews) || 0;

//                   const availability =
//                     service.provider?.availabilityStatus ||
//                     service.availabilityStatus ||
//                     "Availability not specified";

//                   const isAvailable =
//                     availability.toLowerCase() === "available";

//                   return (
//                     <article
//                       key={serviceId}
//                       className="group flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
//                     >
//                       {/* Category image and availability */}
//                       <div className="relative h-40 overflow-hidden bg-orange-50">
//                         <img
//                           src={image}
//                           alt={service.serviceName}
//                           className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
//                           onError={(event) => {
//                             event.currentTarget.onerror = null;
//                             event.currentTarget.src =
//                               DEFAULT_SERVICE_IMAGE;
//                           }}
//                         />

//                         {/* Category */}
//                         <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#172554] shadow-sm">
//                           {service.category?.name || "General Service"}
//                         </span>

//                         {/* Availability */}
//                         <span
//                           className={`absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
//                             isAvailable
//                               ? "bg-green-600 text-white"
//                               : "bg-white text-slate-700"
//                           }`}
//                         >
//                           {availability}
//                         </span>
//                       </div>

//                       {/* Card Content */}
//                       <div className="flex flex-1 flex-col p-5">
//                         <h3 className="line-clamp-2 min-h-[48px] text-lg font-bold text-[#172554]">
//                           {service.serviceName}
//                         </h3>

//                         {/* Price and rating */}
//                         <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
//                           <div className="min-w-0">
//                             <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//                               Price
//                             </p>

//                             <p className="mt-1 break-words text-lg font-extrabold text-orange-600">
//                               {formatPrice(service.price)}
//                             </p>
//                           </div>

//                           <div className="shrink-0 text-right">
//                             <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
//                               Rating
//                             </p>

//                             <p className="mt-1 flex items-center justify-end gap-1 text-sm font-bold text-slate-800">
//                               <span className="text-lg text-amber-500">★</span>
//                               {rating > 0 ? rating.toFixed(1) : "New"}
//                             </p>

//                             <p className="text-xs text-slate-500">
//                               {reviews} {reviews === 1 ? "review" : "reviews"}
//                             </p>
//                           </div>
//                         </div>

//                         {/* Details Button */}
//                         <Link
//                           to={`/services/${serviceId}`}
//                           className="mt-auto mt-5 block rounded-xl bg-[#172554] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-800"
//                         >
//                           View Service Details
//                         </Link>
//                       </div>
//                     </article>
//                   );
//                 })}
//               </div>

//               {/* Pagination */}
//               {totalPages > 1 && (
//                 <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
//                   <button
//                     type="button"
//                     disabled={currentPage === 1}
//                     onClick={() =>
//                       setCurrentPage((page) => Math.max(1, page - 1))
//                     }
//                     className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
//                   >
//                     Previous
//                   </button>

//                   <span className="px-3 text-sm font-semibold text-slate-600">
//                     Page {currentPage} of {totalPages}
//                   </span>

//                   <button
//                     type="button"
//                     disabled={currentPage >= totalPages}
//                     onClick={() =>
//                       setCurrentPage((page) =>
//                         Math.min(totalPages, page + 1)
//                       )
//                     }
//                     className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
//                   >
//                     Next
//                   </button>
//                 </div>
//               )}
//             </>
//           )}
//         </section>

//         {/* Footer */}
//         <footer className="mt-16 border-t border-orange-200 py-5 text-center">
//           <p className="text-sm font-semibold text-[#172554]">
//             Neighbourhood Network
//           </p>

//           <p className="mt-1 text-xs text-slate-500">
//             Connecting Puducherry with local service providers.
//           </p>
//         </footer>
//       </div>
//     </main>
//   );
// }

// export default CustomerServices;










import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const ITEMS_PER_PAGE = 9;

const FALLBACK_CATEGORIES = [
  "Electrical Services",
  "Plumbing Services",
  "Painting Services",
  "Home Building",
  "Cooking Services",
  "Tree Cutting",
  "Tiles Work",
];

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

function getList(data, key) {
  return Array.isArray(data?.[key]) ? data[key] : [];
}

function getCategoryImage(service) {
  const categoryName =
    typeof service?.category === "object"
      ? service.category?.name?.trim().toLowerCase()
      : "";

  return CATEGORY_IMAGES[categoryName] || DEFAULT_SERVICE_IMAGE;
}

function formatPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "Contact for price";
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Contact for price";
  }

  return `₹${amount.toLocaleString("en-IN")}`;
}

function getProviderId(provider) {
  if (!provider) return "";

  if (typeof provider === "string") {
    return provider;
  }

  return provider._id || provider.id || "";
}

function getProviderName(provider) {
  if (!provider) return "Provider";

  if (typeof provider === "string") {
    return "View Provider";
  }

  return provider.name || "View Provider";
}

function CustomerServices() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState("");
  const [area, setArea] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    category: "",
    area: "",
    minPrice: "",
    maxPrice: "",
    sort: "newest",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalServices, setTotalServices] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Fetch categories and areas
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [categoryResponse, areaResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/categories`),
          fetch(`${API_BASE_URL}/api/areas`),
        ]);

        const categoryData = await categoryResponse.json();
        const areaData = await areaResponse.json();

        if (categoryResponse.ok) {
          setCategories(getList(categoryData, "categories"));
        }

        if (areaResponse.ok) {
          setAreas(getList(areaData, "areas"));
        }
      } catch (err) {
        console.error("Failed to load categories and areas:", err);
      }
    };

    fetchOptions();
  }, []);

  // Fetch services
  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (appliedFilters.search.trim()) {
          params.set("search", appliedFilters.search.trim());
        }

        if (appliedFilters.category) {
          params.set("category", appliedFilters.category);
        }

        if (appliedFilters.area) {
          params.set("area", appliedFilters.area);
        }

        const min = appliedFilters.minPrice;
        const max = appliedFilters.maxPrice;

        if (min !== undefined && min !== null && String(min).trim() !== "") {
          const minValue = Number(min);

          if (!Number.isFinite(minValue) || minValue < 0) {
            throw new Error("Please enter a valid minimum price.");
          }

          params.set("minPrice", String(minValue));
        }

        if (max !== undefined && max !== null && String(max).trim() !== "") {
          const maxValue = Number(max);

          if (!Number.isFinite(maxValue) || maxValue < 0) {
            throw new Error("Please enter a valid maximum price.");
          }

          params.set("maxPrice", String(maxValue));
        }

        params.set("sort", appliedFilters.sort || "newest");
        params.set("page", String(currentPage));
        params.set("limit", String(ITEMS_PER_PAGE));

        const response = await fetch(
          `${API_BASE_URL}/api/services?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load services.");
        }

        const serviceList = getList(data, "services");

        setServices(serviceList);

        const pagination = data.pagination || {};

        setTotalServices(pagination.totalServices ?? serviceList.length);
        setTotalPages(Math.max(1, pagination.totalPages ?? 1));
      } catch (err) {
        setServices([]);
        setTotalServices(0);
        setTotalPages(1);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [appliedFilters, currentPage, retryCount]);

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) return categories;

    return FALLBACK_CATEGORIES.map((name) => ({ name }));
  }, [categories]);

  const handleSearch = (event) => {
    event.preventDefault();

    setAppliedFilters((previous) => ({
      ...previous,
      search: searchInput.trim(),
    }));

    setCurrentPage(1);
  };

  const handleFilterSubmit = (event) => {
    event.preventDefault();

    const min = minPrice.trim();
    const max = maxPrice.trim();

    if (min !== "" && (!Number.isFinite(Number(min)) || Number(min) < 0)) {
      setError("Please enter a valid minimum price.");
      return;
    }

    if (max !== "" && (!Number.isFinite(Number(max)) || Number(max) < 0)) {
      setError("Please enter a valid maximum price.");
      return;
    }

    if (min !== "" && max !== "" && Number(min) > Number(max)) {
      setError("Minimum price cannot be greater than maximum price.");
      return;
    }

    setError("");

    setAppliedFilters({
      search: searchInput.trim(),
      category,
      area,
      minPrice: min,
      maxPrice: max,
      sort,
    });

    setCurrentPage(1);
  };

  const handleClearAll = () => {
    setSearchInput("");
    setCategory("");
    setArea("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");

    setAppliedFilters({
      search: "",
      category: "",
      area: "",
      minPrice: "",
      maxPrice: "",
      sort: "newest",
    });

    setCurrentPage(1);
    setError("");
  };

  return (
    <main className="min-h-screen w-full bg-[#FFF7ED] text-slate-800">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
        {/* Page Heading */}
        <section className="mb-7">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
            Service Connect
          </p>

          <h1 className="text-2xl font-extrabold leading-tight text-[#172554] sm:text-3xl lg:text-4xl">
            Browse services offered by local providers in Puducherry.
          </h1>
        </section>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="mb-6 flex w-full flex-col gap-3 sm:flex-row"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search for a service..."
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            className="rounded-xl bg-[#172554] px-8 py-3.5 font-semibold text-white transition hover:bg-blue-800"
          >
            Search
          </button>
        </form>

        {/* Filters */}
        <section className="mb-10 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-[#172554] sm:text-xl">
            Choose filters to find the right service.
          </h2>

          <p className="mb-5 mt-1 text-sm text-slate-500">
            Refine your search by category, area and price.
          </p>

          <form onSubmit={handleFilterSubmit}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Service Category
                </label>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
                >
                  <option value="">All Categories</option>

                  {categoryOptions.map((item, index) => (
                    <option
                      key={item._id || item.name || index}
                      value={item._id || ""}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Puducherry Area
                </label>

                <select
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
                >
                  <option value="">All Areas</option>

                  {areas.map((item) => (
                    <option key={item._id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Minimum Price (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="Enter minimum price"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Maximum Price (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Enter maximum price"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Sort By
                </label>

                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-600"
                >
                  <option value="newest">Recently Added</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="highest-rated">Highest Rated</option>
                  <option value="most-reviewed">Most Reviewed</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleClearAll}
                className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear All
              </button>

              <button
                type="submit"
                className="rounded-xl bg-[#F97316] px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                Find Services
              </button>
            </div>
          </form>
        </section>

        {/* Available Services */}
        <section>
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold text-[#172554] sm:text-3xl">
                Available Services
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Find local services in your neighbourhood.
              </p>
            </div>

            {!loading && (
              <p className="text-sm font-semibold text-slate-600">
                {totalServices} services found
              </p>
            )}
          </div>

          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl border border-orange-100 bg-white"
                >
                  <div className="h-40 bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-1/3 rounded bg-slate-200" />
                    <div className="h-5 w-3/4 rounded bg-slate-200" />
                    <div className="h-4 w-1/2 rounded bg-slate-200" />
                    <div className="h-10 rounded bg-slate-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <h3 className="text-xl font-bold text-[#172554]">
                No services found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or filters.
              </p>

              <button
                type="button"
                onClick={handleClearAll}
                className="mt-5 rounded-xl bg-[#172554] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              {/* Service Cards */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {services.map((service) => {
                  const serviceId = service._id;
                  const image = getCategoryImage(service);

                  const rating = Number(service.averageRating) || 0;
                  const reviews = Number(service.totalReviews) || 0;

                  const availability =
                    service.provider?.availabilityStatus ||
                    service.availabilityStatus ||
                    "Availability not specified";

                  const isAvailable =
                    availability.toLowerCase() === "available";

                  const providerId = getProviderId(service.provider);
                  const providerName = getProviderName(service.provider);

                  return (
                    <article
                      key={serviceId}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      {/* Category image and availability */}
                      <div className="relative h-40 overflow-hidden bg-orange-50">
                        <img
                          src={image}
                          alt={service.serviceName}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = DEFAULT_SERVICE_IMAGE;
                          }}
                        />

                        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#172554] shadow-sm">
                          {service.category?.name || "General Service"}
                        </span>

                        <span
                          className={`absolute bottom-3 left-3 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${
                            isAvailable
                              ? "bg-green-600 text-white"
                              : "bg-white text-slate-700"
                          }`}
                        >
                          {availability}
                        </span>
                      </div>

                      {/* Card Content */}
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="line-clamp-2 min-h-[48px] text-lg font-bold text-[#172554]">
                          {service.serviceName}
                        </h3>

                        {/* Provider Profile Link */}
                        <div className="mt-3 flex items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                            {providerName.charAt(0).toUpperCase()}
                          </span>

                          <div className="min-w-0">
                            <p className="text-xs text-slate-500">
                              Service Provider
                            </p>

                            {providerId ? (
                              <Link
                                to={`/provider/${providerId}`}
                                className="block truncate text-sm font-semibold text-blue-700 hover:text-orange-600 hover:underline"
                              >
                                {providerName} · View Profile
                              </Link>
                            ) : (
                              <p className="text-sm font-semibold text-slate-700">
                                {providerName}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Price and rating */}
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <div className="min-w-0">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                              Price
                            </p>

                            <p className="mt-1 break-words text-lg font-extrabold text-orange-600">
                              {formatPrice(service.price)}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                              Rating
                            </p>

                            <p className="mt-1 flex items-center justify-end gap-1 text-sm font-bold text-slate-800">
                              <span className="text-lg text-amber-500">★</span>
                              {rating > 0 ? rating.toFixed(1) : "New"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {reviews} {reviews === 1 ? "review" : "reviews"}
                            </p>
                          </div>
                        </div>

                        {/* Details Button */}
                        <Link
                          to={`/services/${serviceId}`}
                          className="mt-5 block rounded-xl bg-[#172554] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-blue-800"
                        >
                          View Service Details
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-3 text-sm font-semibold text-slate-600">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      )
                    }
                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-orange-200 py-5 text-center">
          <p className="text-sm font-semibold text-[#172554]">
           Service Connect
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Connecting Puducherry with local service providers.
          </p>
        </footer>
      </div>
    </main>
  );
}

export default CustomerServices;
