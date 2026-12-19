
// import { useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// function ServiceDetails() {
//   const { id } = useParams();

//   const [service, setService] = useState(null);
//   const [reviews, setReviews] = useState([]);
//   const [ratingSummary, setRatingSummary] = useState({
//     averageRating: 0,
//     totalReviews: 0,
//     ratingDistribution: {},
//   });

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [activeImage, setActiveImage] = useState(0);

//   useEffect(() => {
//     const fetchServiceDetails = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await fetch(
//           `${API_BASE_URL}/api/services/${id}`
//         );

//         const data = await response.json();

//         if (!response.ok || data.success === false) {
//           throw new Error(
//             data.message || "Unable to load service details."
//           );
//         }

//         const serviceData = data.service;

//         if (!serviceData?._id) {
//           throw new Error("Service details not found.");
//         }

//         setService(serviceData);
//         setReviews(Array.isArray(data.reviews) ? data.reviews : []);

//         setRatingSummary(
//           data.ratingSummary || {
//             averageRating: 0,
//             totalReviews: 0,
//             ratingDistribution: {},
//           }
//         );

//         setActiveImage(0);
//       } catch (err) {
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (id) fetchServiceDetails();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-orange-50 flex items-center justify-center">
//         <div className="text-center">
//           <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-900 border-t-transparent" />
//           <p className="mt-4 text-gray-600">
//             Loading service details...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (error || !service) {
//     return (
//       <div className="min-h-screen bg-orange-50 px-4 py-20">
//         <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
//           <h2 className="text-2xl font-bold text-blue-950">
//             Service Not Found
//           </h2>
//           <p className="mt-3 text-gray-600">{error}</p>

//           <Link
//             to="/services"
//             className="mt-6 inline-block rounded-lg bg-blue-900 px-6 py-3 font-semibold text-white hover:bg-blue-800"
//           >
//             Back to Services
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const provider = service.provider || {};
//   const category = service.category || {};

//   const images = (service.images || []).filter(
//     (image) => image?.imageUrl
//   );

//   const rating = Number(ratingSummary.averageRating || 0);
//   const reviewCount = Number(ratingSummary.totalReviews || 0);

//   const availability =
//     provider.availabilityStatus ||
//     service.availabilityStatus ||
//     "Not specified";

//   const phone = provider.phone || provider.phoneNumber || "";

//   const serviceAreas = Array.isArray(service.serviceAreas)
//     ? service.serviceAreas
//     : [];

//   const currentImage = images[activeImage];

//   const getImageUrl = (imageUrl) => {
//     if (!imageUrl) return "";

//     if (
//       imageUrl.startsWith("http://") ||
//       imageUrl.startsWith("https://")
//     ) {
//       return imageUrl;
//     }

//     return `${API_BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
//   };

//   const showPreviousImage = () => {
//     setActiveImage((previous) =>
//       previous === 0 ? images.length - 1 : previous - 1
//     );
//   };

//   const showNextImage = () => {
//     setActiveImage((previous) =>
//       previous === images.length - 1 ? 0 : previous + 1
//     );
//   };

//   const formatDate = (date) => {
//     if (!date) return "";

//     return new Date(date).toLocaleDateString("en-IN", {
//       day: "numeric",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const workingDays = Array.isArray(provider.workingDays)
//     ? provider.workingDays.join(", ")
//     : provider.workingDays;

//   const workingHours =
//     typeof provider.workingHours === "object" &&
//     provider.workingHours !== null
//       ? `${provider.workingHours.start || ""} - ${
//           provider.workingHours.end || ""
//         }`
//       : provider.workingHours;

//   return (
//     <main className="min-h-screen bg-orange-50 px-4 py-8 sm:px-6 lg:px-10">
//       <div className="mx-auto max-w-7xl">

//         <Link
//           to="/services"
//           className="mb-6 inline-flex items-center gap-2 font-semibold text-blue-900 hover:text-orange-600"
//         >
//           ← Back to Available Services
//         </Link>

//         <div className="mb-8">
//           <p className="text-sm font-bold uppercase tracking-wider text-orange-600">
//             Neighbourhood Network
//           </p>

//           <h1 className="mt-2 text-3xl font-bold text-blue-950 sm:text-4xl">
//             Service Details
//           </h1>

//           <p className="mt-2 text-gray-600">
//             Find all the details about this local service.
//           </p>
//         </div>

//         <div
//           className={`grid gap-8 ${
//             images.length > 0 ? "lg:grid-cols-2" : "lg:grid-cols-1"
//           }`}
//         >
//           {/* Service Images */}
//           {images.length > 0 && (
//             <section>
//               <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm">
//                 <img
//                   src={getImageUrl(currentImage.imageUrl)}
//                   alt={service.serviceName || "Service"}
//                   onError={(event) => {
//                     event.currentTarget.style.display = "none";
//                   }}
//                   className="h-80 w-full object-cover sm:h-[430px]"
//                 />

//                 {images.length > 1 && (
//                   <>
//                     <button
//                       type="button"
//                       onClick={showPreviousImage}
//                       aria-label="Previous image"
//                       className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-blue-950 shadow-md hover:bg-orange-500 hover:text-white"
//                     >
//                       ‹
//                     </button>

//                     <button
//                       type="button"
//                       onClick={showNextImage}
//                       aria-label="Next image"
//                       className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-blue-950 shadow-md hover:bg-orange-500 hover:text-white"
//                     >
//                       ›
//                     </button>

//                     <span className="absolute bottom-4 right-4 rounded-full bg-blue-950/80 px-4 py-2 text-sm font-semibold text-white">
//                       {activeImage + 1} / {images.length}
//                     </span>
//                   </>
//                 )}
//               </div>

//               {images.length > 1 && (
//                 <div className="mt-5 flex justify-center gap-2">
//                   {images.map((image, index) => (
//                     <button
//                       key={image._id || index}
//                       type="button"
//                       onClick={() => setActiveImage(index)}
//                       aria-label={`Show image ${index + 1}`}
//                       className={`h-2.5 rounded-full transition-all ${
//                         activeImage === index
//                           ? "w-8 bg-orange-500"
//                           : "w-2.5 bg-blue-200 hover:bg-blue-400"
//                       }`}
//                     />
//                   ))}
//                 </div>
//               )}
//             </section>
//           )}

//           {/* Service Information */}
//           <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
//             <div className="flex flex-wrap items-center justify-between gap-3">
//               <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-900">
//                 {category.name || "Service"}
//               </span>

//               <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
//                 {availability}
//               </span>
//             </div>

//             <h2 className="mt-6 text-2xl font-bold text-blue-950 sm:text-3xl">
//               {service.serviceName}
//             </h2>

//             <div className="mt-6 flex flex-wrap items-center justify-between gap-5 border-b border-gray-100 pb-6">
//               <div>
//                 <p className="text-sm text-gray-500">Service Price</p>
//                 <p className="mt-1 text-3xl font-bold text-orange-600">
//                   {service.price !== null && service.price !== undefined
//                     ? `₹${Number(service.price).toLocaleString("en-IN")}`
//                     : "Contact for price"}
//                 </p>
//               </div>

//               <div>
//                 <p className="text-sm text-gray-500">
//                   Customer Rating
//                 </p>

//                 <p className="mt-1 text-xl font-bold text-blue-950">
//                   <span className="text-yellow-500">★</span>{" "}
//                   {rating.toFixed(1)}
//                 </p>

//                 <p className="text-sm text-gray-500">
//                   {reviewCount} reviews
//                 </p>
//               </div>
//             </div>

//             <div className="mt-6">
//               <h3 className="text-lg font-bold text-blue-950">
//                 About This Service
//               </h3>

//               <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
//                 {service.description || "No description available."}
//               </p>
//             </div>

//             {service.pricingDetails && (
//               <div className="mt-6">
//                 <h3 className="font-bold text-blue-950">
//                   Pricing Details
//                 </h3>
//                 <p className="mt-2 whitespace-pre-line leading-7 text-gray-600">
//                   {service.pricingDetails}
//                 </p>
//               </div>
//             )}

//             <div className="mt-8 rounded-xl bg-orange-50 p-5">
//               <h3 className="text-lg font-bold text-blue-950">
//                 Service Provider
//               </h3>

//               <p className="mt-3 text-lg font-semibold text-gray-800">
//                 {provider.name || "Provider information unavailable"}
//               </p>

//               {provider.description && (
//                 <p className="mt-2 text-sm leading-6 text-gray-600">
//                   {provider.description}
//                 </p>
//               )}

//               {provider.experience !== undefined && (
//                 <p className="mt-2 text-sm text-gray-600">
//                   Experience: {provider.experience} years
//                 </p>
//               )}

//               {workingDays && (
//                 <p className="mt-2 text-sm text-gray-600">
//                   Working Days: {workingDays}
//                 </p>
//               )}

//               {workingHours && (
//                 <p className="mt-2 text-sm text-gray-600">
//                   Working Hours: {workingHours}
//                 </p>
//               )}
//             </div>

//             <div className="mt-6">
//               <h3 className="font-bold text-blue-950">
//                 Service Areas
//               </h3>

//               <div className="mt-3 flex flex-wrap gap-2">
//                 {service.coverageType === "All Puducherry" ? (
//                   <span className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-900">
//                     All Puducherry
//                   </span>
//                 ) : serviceAreas.length > 0 ? (
//                   serviceAreas.map((area, index) => (
//                     <span
//                       key={index}
//                       className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-900"
//                     >
//                       {area}
//                     </span>
//                   ))
//                 ) : (
//                   <span className="text-sm text-gray-500">
//                     Area information unavailable.
//                   </span>
//                 )}
//               </div>
//             </div>

//             <div className="mt-8">
//               {phone ? (
//                 <a
//                   href={`tel:${phone}`}
//                   className="block w-full rounded-xl bg-orange-500 px-6 py-4 text-center font-bold text-white transition hover:bg-orange-600"
//                 >
//                   Contact Provider
//                 </a>
//               ) : (
//                 <p className="rounded-xl bg-gray-100 px-4 py-4 text-center text-sm text-gray-600">
//                   Provider contact number is not available.
//                 </p>
//               )}
//             </div>
//           </section>
//         </div>

//         {/* Customer Reviews */}
//         <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
//           <div className="flex flex-wrap items-center justify-between gap-4">
//             <div>
//               <h2 className="text-2xl font-bold text-blue-950">
//                 Customer Reviews
//               </h2>

//               <p className="mt-2 text-gray-500">
//                 Feedback from customers who used this service.
//               </p>
//             </div>

//             <div className="text-right">
//               <p className="text-2xl font-bold text-blue-950">
//                 <span className="text-yellow-500">★</span>{" "}
//                 {rating.toFixed(1)}
//               </p>

//               <p className="text-sm text-gray-500">
//                 {reviewCount} reviews
//               </p>
//             </div>
//           </div>

//           {/* Rating Distribution */}
//           {reviewCount > 0 && (
//             <div className="mt-6 max-w-xl space-y-2">
//               {[5, 4, 3, 2, 1].map((star) => {
//                 const count =
//                   ratingSummary.ratingDistribution?.[star] || 0;

//                 const percentage = (count / reviewCount) * 100;

//                 return (
//                   <div
//                     key={star}
//                     className="flex items-center gap-3 text-sm"
//                   >
//                     <span className="w-12 text-gray-600">
//                       {star} ★
//                     </span>

//                     <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
//                       <div
//                         className="h-full rounded-full bg-orange-500"
//                         style={{ width: `${percentage}%` }}
//                       />
//                     </div>

//                     <span className="w-8 text-right text-gray-500">
//                       {count}
//                     </span>
//                   </div>
//                 );
//               })}
//             </div>
//           )}

//           {reviews.length > 0 ? (
//             <div className="mt-6 grid gap-4 md:grid-cols-2">
//               {reviews.map((review) => (
//                 <article
//                   key={review._id}
//                   className="rounded-xl border border-gray-100 p-5"
//                 >
//                   <div className="flex flex-wrap items-center justify-between gap-3">
//                     <h3 className="font-semibold text-blue-950">
//                       {review.customerName || "Customer"}
//                     </h3>

//                     <span className="font-semibold text-yellow-500">
//                       {"★".repeat(
//                         Math.max(
//                           0,
//                           Math.min(5, Number(review.rating) || 0)
//                         )
//                       )}
//                       <span className="ml-1 text-gray-600">
//                         {Number(review.rating || 0)}/5
//                       </span>
//                     </span>
//                   </div>

//                   <p className="mt-3 whitespace-pre-line leading-6 text-gray-600">
//                     {review.comment}
//                   </p>

//                   <p className="mt-4 text-xs text-gray-400">
//                     {formatDate(review.createdAt)}
//                   </p>
//                 </article>
//               ))}
//             </div>
//           ) : (
//             <p className="mt-6 rounded-xl bg-gray-50 p-6 text-center text-gray-500">
//               No customer reviews available yet.
//             </p>
//           )}
//         </section>
//       </div>
//     </main>
//   );
// }

// export default ServiceDetails;











// import { useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const getImageUrl = (imageUrl) => {
//   if (!imageUrl) return "";

//   if (
//     imageUrl.startsWith("http://") ||
//     imageUrl.startsWith("https://")
//   ) {
//     return imageUrl;
//   }

//   return `${API_BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
// };

// const formatDate = (date) => {
//   if (!date) return "Date unavailable";

//   return new Date(date).toLocaleDateString("en-IN", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatPrice = (price) => {
//   if (price === undefined || price === null || price === "") {
//     return "Contact provider";
//   }

//   return `₹${Number(price).toLocaleString("en-IN")}`;
// };

// const getRatingCount = (distribution, rating) => {
//   if (!distribution) return 0;

//   if (Array.isArray(distribution)) {
//     const item = distribution.find(
//       (entry) => Number(entry.rating || entry._id) === rating
//     );

//     return Number(item?.count || item?.total || 0);
//   }

//   return Number(
//     distribution[rating] ??
//     distribution[String(rating)] ??
//     distribution[`${rating}Star`] ??
//     0
//   );
// };

// function ServiceDetails() {
//   const { id } = useParams();

//   const [service, setService] = useState(null);
//   const [reviews, setReviews] = useState([]);
//   const [ratingSummary, setRatingSummary] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [showReviews, setShowReviews] = useState(false);
//   const [activeImage, setActiveImage] = useState(0);

//   useEffect(() => {
//     const fetchServiceDetails = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await fetch(
//           `${API_BASE_URL}/api/services/${id}`
//         );

//         const data = await response.json();

//         if (!response.ok || !data.success) {
//           throw new Error(
//             data.message || "Unable to load service details."
//           );
//         }

//         setService(data.service || null);
//         setReviews(data.reviews || []);
//         setRatingSummary(data.ratingSummary || null);
//         setActiveImage(0);
//         setShowReviews(false);
//       } catch (err) {
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServiceDetails();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-[#FFF7ED] px-4 py-20 text-center">
//         <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-900 border-t-transparent" />

//         <p className="mt-4 text-sm font-medium text-slate-600">
//           Loading service details...
//         </p>
//       </div>
//     );
//   }

//   if (error || !service) {
//     return (
//       <div className="min-h-screen bg-[#FFF7ED] px-4 py-20">
//         <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
//           <h2 className="text-xl font-bold text-slate-900">
//             Service not found
//           </h2>

//           <p className="mt-2 text-sm text-slate-600">
//             {error || "This service is not available."}
//           </p>

//           <Link
//             to="/services"
//             className="mt-6 inline-flex rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
//           >
//             Back to Services
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const images = (service.images || []).filter(
//     (image) => image?.imageUrl
//   );

//   const sortedImages = [
//     ...images.filter((image) => image.isMain),
//     ...images.filter((image) => !image.isMain),
//   ];

//   const currentImage = sortedImages[activeImage];

//   const averageRating = Number(
//     ratingSummary?.averageRating ??
//     ratingSummary?.average ??
//     service.averageRating ??
//     0
//   );

//   const totalReviews = Number(
//     ratingSummary?.totalReviews ??
//     ratingSummary?.total ??
//     service.totalReviews ??
//     reviews.length
//   );

//   const distribution =
//     ratingSummary?.ratingDistribution ??
//     ratingSummary?.distribution ??
//     ratingSummary?.ratings ??
//     {};

//   const ratingRows = [5, 4, 3, 2, 1].map((rating) => ({
//     rating,
//     count: getRatingCount(distribution, rating),
//   }));

//   const maxRatingCount = Math.max(
//     ...ratingRows.map((item) => item.count),
//     1
//   );

//   const provider = service.provider || {};

//   const serviceAreas = Array.isArray(service.serviceAreas)
//     ? service.serviceAreas
//     : [];

//   const nextImage = () => {
//     setActiveImage((previous) =>
//       previous === sortedImages.length - 1 ? 0 : previous + 1
//     );
//   };

//   const previousImage = () => {
//     setActiveImage((previous) =>
//       previous === 0 ? sortedImages.length - 1 : previous - 1
//     );
//   };

//   return (
//     <div className="min-h-screen bg-[#FFF7ED] px-4 py-8 sm:px-6 lg:px-10">
//       <div className="mx-auto max-w-7xl">

//         {/* Back navigation */}
//         <Link
//           to="/services"
//           className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:text-orange-600"
//         >
//           <span>←</span>
//           Back to Services
//         </Link>

//         {/* Main two-column section */}
//         <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.85fr_1.15fr]">

//           {/* LEFT COLUMN */}
//           <div className="flex flex-col gap-5">

//             {/* Service image */}
//             {sortedImages.length > 0 && (
//               <div className="relative h-64 overflow-hidden rounded-2xl bg-slate-200 shadow-sm sm:h-72">
//                 <img
//                   src={getImageUrl(currentImage?.imageUrl)}
//                   alt={service.serviceName || "Service"}
//                   className="h-full w-full object-cover"
//                   onError={(event) => {
//                     event.currentTarget.style.display = "none";
//                   }}
//                 />

//                 {sortedImages.length > 1 && (
//                   <>
//                     <button
//                       type="button"
//                       onClick={previousImage}
//                       aria-label="Previous image"
//                       className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//                     >
//                       ‹
//                     </button>

//                     <button
//                       type="button"
//                       onClick={nextImage}
//                       aria-label="Next image"
//                       className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//                     >
//                       ›
//                     </button>

//                     <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
//                       {activeImage + 1} / {sortedImages.length}
//                     </div>
//                   </>
//                 )}
//               </div>
//             )}

//             {/* Customer Reviews Summary */}
//             <section className="flex-1 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Customer Reviews
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Feedback from customers who used this service.
//               </p>

//               {/* Average rating */}
//               <div className="mt-5 flex items-center gap-3">
//                 <span className="text-4xl font-extrabold text-slate-900">
//                   {averageRating.toFixed(1)}
//                 </span>

//                 <div>
//                   <div className="text-xl tracking-wide text-amber-500">
//                     ★★★★★
//                   </div>

//                   <p className="text-sm text-slate-500">
//                     {totalReviews}{" "}
//                     {totalReviews === 1 ? "review" : "reviews"}
//                   </p>
//                 </div>
//               </div>

//               {/* Rating distribution */}
//               <div className="mt-6 space-y-3">
//                 {ratingRows.map((item) => {
//                   const percentage =
//                     (item.count / maxRatingCount) * 100;

//                   return (
//                     <div
//                       key={item.rating}
//                       className="flex items-center gap-3"
//                     >
//                       <span className="w-10 shrink-0 text-sm font-medium text-slate-600">
//                         {item.rating} ★
//                       </span>

//                       <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
//                         <div
//                           className="h-full rounded-full bg-amber-400 transition-all"
//                           style={{ width: `${percentage}%` }}
//                         />
//                       </div>

//                       <span className="w-8 text-right text-sm font-medium text-slate-600">
//                         {item.count}
//                       </span>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* View Reviews button */}
//               <button
//                 type="button"
//                 onClick={() =>
//                   setShowReviews((previous) => !previous)
//                 }
//                 className="mt-7 w-full rounded-xl border border-blue-900 px-5 py-3 text-sm font-bold text-blue-900 transition hover:bg-blue-900 hover:text-white"
//               >
//                 {showReviews ? "Hide Reviews" : "View Reviews"}
//               </button>
//             </section>
//           </div>

//           {/* RIGHT COLUMN: SERVICE DETAILS */}
//           <section className="flex flex-col rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">

//             {/* Category and availability */}
//             <div className="flex flex-wrap items-center gap-2">
//               {service.category?.name && (
//                 <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
//                   {service.category.name}
//                 </span>
//               )}

//               <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
//                 {provider.availabilityStatus ||
//                   service.availabilityStatus ||
//                   "Availability not specified"}
//               </span>
//             </div>

//             {/* Service name */}
//             <h1 className="mt-5 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
//               {service.serviceName}
//             </h1>

//             {/* Rating */}
//             <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
//               <span className="font-bold text-amber-500">
//                 ★ {averageRating.toFixed(1)}
//               </span>

//               <span className="text-slate-500">
//                 ({totalReviews} reviews)
//               </span>
//             </div>

//             <div className="my-6 border-t border-slate-100" />

//             {/* Description */}
//             <div>
//               <h2 className="text-lg font-bold text-slate-900">
//                 About This Service
//               </h2>

//               <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
//                 {service.description || "No description available."}
//               </p>
//             </div>

//             {/* Pricing */}
//             <div className="mt-6 rounded-xl bg-orange-50 p-5">
//               <p className="text-sm font-medium text-slate-600">
//                 Service Price
//               </p>

//               <p className="mt-1 text-2xl font-extrabold text-blue-900">
//                 {formatPrice(service.price)}
//               </p>

//               {service.pricingDetails && (
//                 <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                   {service.pricingDetails}
//                 </p>
//               )}
//             </div>

//             {/* Service areas */}
//             <div className="mt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Service Areas
//               </h2>

//               <p className="mt-2 text-sm text-slate-600">
//                 {service.coverageType === "All Puducherry"
//                   ? "Available across Puducherry."
//                   : serviceAreas.length > 0
//                     ? serviceAreas
//                         .map((area) =>
//                           typeof area === "string"
//                             ? area
//                             : area.name
//                         )
//                         .filter(Boolean)
//                         .join(", ")
//                     : "Service area information not available."}
//               </p>
//             </div>

//             {/* Provider details */}
//             <div className="mt-6 border-t border-slate-100 pt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Service Provider
//               </h2>

//               <div className="mt-4 flex items-center gap-4">
//                 {provider.profileImage ? (
//                   <img
//                     src={getImageUrl(provider.profileImage)}
//                     alt={provider.name || "Provider"}
//                     className="h-14 w-14 rounded-full object-cover"
//                   />
//                 ) : (
//                   <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-blue-900">
//                     {(provider.name || "P").charAt(0).toUpperCase()}
//                   </div>
//                 )}

//                 <div>
//                   <h3 className="font-bold text-slate-900">
//                     {provider.name || "Service Provider"}
//                   </h3>

//                   {provider.experience !== undefined && (
//                     <p className="mt-1 text-sm text-slate-500">
//                       {provider.experience} years experience
//                     </p>
//                   )}
//                 </div>
//               </div>

//               {provider.description && (
//                 <p className="mt-3 text-sm leading-6 text-slate-600">
//                   {provider.description}
//                 </p>
//               )}
//             </div>

//             {/* Contact provider */}
//             {/* <div className="mt-auto pt-7">
//               {provider.phone ? (
//                 <a
//                   href={`tel:${provider.phone}`}
//                   className="flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
//                 >
//                   Contact Provider
//                 </a>
//               ) : (
//                 <p className="rounded-xl bg-slate-100 px-5 py-3 text-center text-sm font-medium text-slate-600">
//                   Contact information not available.
//                 </p>
//               )}
//             </div> */}


// {/* Contact Provider */}
// <div className="mt-auto border-t border-slate-100 pt-6">
//   <h2 className="text-lg font-bold text-slate-900">
//     Contact Provider
//   </h2>

//   {provider.phone ? (
//     <div className="mt-4 rounded-xl bg-blue-50 p-5">
//       <div className="flex items-center gap-3">
//         <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue-900">
//           <span className="text-xl">☎</span>
//         </div>

//         <div>
//           <p className="text-xs font-medium text-slate-500">
//             Provider Phone Number
//           </p>

//           <p className="mt-1 text-xl font-bold tracking-wide text-slate-900">
//             {provider.phone}
//           </p>
//         </div>
//       </div>

//       <a
//         href={`tel:${provider.phone}`}
//         className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
//       >
//         <span>☎</span>
//         Call Provider
//       </a>
//     </div>
//   ) : (
//     <p className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
//       Contact information not available.
//     </p>
//   )}
// </div>

//           </section>
//         </div>

//         {/* SEPARATE FULL-WIDTH CUSTOMER REVIEWS */}
//         {showReviews && (
//           <section className="mt-6 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">

//             <div className="flex flex-wrap items-center justify-between gap-3">
//               <div>
//                 <h2 className="text-xl font-bold text-slate-900">
//                   Customer Reviews
//                 </h2>

//                 <p className="mt-1 text-sm text-slate-500">
//                   Feedback from customers who used this service.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowReviews(false)}
//                 className="rounded-xl border border-blue-900 px-4 py-2 text-sm font-semibold text-blue-900 transition hover:bg-blue-900 hover:text-white"
//               >
//                 Hide Reviews
//               </button>
//             </div>

//             {reviews.length === 0 ? (
//               <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
//                 No customer reviews available yet.
//               </p>
//             ) : (
//               <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
//                 {reviews.map((review, index) => (
//                   <article
//                     key={review._id || index}
//                     className="rounded-xl border border-slate-100 bg-slate-50 p-5"
//                   >
//                     <div className="flex flex-wrap items-start justify-between gap-2">
//                       <div>
//                         <h3 className="font-semibold text-slate-900">
//                           {review.customerName || "Customer"}
//                         </h3>

//                         <p className="mt-1 text-xs text-slate-500">
//                           {formatDate(review.createdAt)}
//                         </p>
//                       </div>

//                       <span className="rounded-lg bg-amber-50 px-3 py-1 text-sm font-bold text-amber-600">
//                         ★ {Number(review.rating || 0).toFixed(1)}
//                       </span>
//                     </div>

//                     <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                       {review.comment || "No comment provided."}
//                     </p>
//                   </article>
//                 ))}
//               </div>
//             )}
//           </section>
//         )}
//       </div>
//     </div>
//   );
// }

// export default ServiceDetails;











// import { useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const getImageUrl = (imageUrl) => {
//   if (!imageUrl) return "";

//   if (
//     imageUrl.startsWith("http://") ||
//     imageUrl.startsWith("https://")
//   ) {
//     return imageUrl;
//   }

//   return `${API_BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
// };

// const formatDate = (date) => {
//   if (!date) return "Date unavailable";

//   return new Date(date).toLocaleDateString("en-IN", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatPrice = (price) => {
//   if (price === undefined || price === null || price === "") {
//     return "Contact provider";
//   }

//   return `₹${Number(price).toLocaleString("en-IN")}`;
// };

// const getRatingCount = (distribution, rating) => {
//   if (!distribution) return 0;

//   if (Array.isArray(distribution)) {
//     const item = distribution.find(
//       (entry) => Number(entry.rating || entry._id) === rating
//     );

//     return Number(item?.count || item?.total || 0);
//   }

//   return Number(
//     distribution[rating] ??
//     distribution[String(rating)] ??
//     distribution[`${rating}Star`] ??
//     0
//   );
// };

// function ServiceDetails() {
//   const { id } = useParams();

//   const [service, setService] = useState(null);
//   const [reviews, setReviews] = useState([]);
//   const [ratingSummary, setRatingSummary] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [showReviews, setShowReviews] = useState(false);
//   const [activeImage, setActiveImage] = useState(0);

//   useEffect(() => {
//     const fetchServiceDetails = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await fetch(
//           `${API_BASE_URL}/api/services/${id}`
//         );

//         const data = await response.json();

//         if (!response.ok || !data.success) {
//           throw new Error(
//             data.message || "Unable to load service details."
//           );
//         }

//         setService(data.service || null);
//         setReviews(data.reviews || []);
//         setRatingSummary(data.ratingSummary || null);
//         setActiveImage(0);
//         setShowReviews(false);
//       } catch (err) {
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServiceDetails();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-[#FFF7ED] px-4 py-20 text-center">
//         <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-900 border-t-transparent" />

//         <p className="mt-4 text-sm font-medium text-slate-600">
//           Loading service details...
//         </p>
//       </div>
//     );
//   }

//   if (error || !service) {
//     return (
//       <div className="min-h-screen bg-[#FFF7ED] px-4 py-20">
//         <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
//           <h2 className="text-xl font-bold text-slate-900">
//             Service not found
//           </h2>

//           <p className="mt-2 text-sm text-slate-600">
//             {error || "This service is not available."}
//           </p>

//           <Link
//             to="/services"
//             className="mt-6 inline-flex rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
//           >
//             Back to Services
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const images = (service.images || []).filter(
//     (image) => image?.imageUrl
//   );

//   const sortedImages = [
//     ...images.filter((image) => image.isMain),
//     ...images.filter((image) => !image.isMain),
//   ];

//   const currentImage = sortedImages[activeImage];

//   const averageRating = Number(
//     ratingSummary?.averageRating ??
//     ratingSummary?.average ??
//     service.averageRating ??
//     0
//   );

//   const totalReviews = Number(
//     ratingSummary?.totalReviews ??
//     ratingSummary?.total ??
//     service.totalReviews ??
//     reviews.length
//   );

//   const distribution =
//     ratingSummary?.ratingDistribution ??
//     ratingSummary?.distribution ??
//     ratingSummary?.ratings ??
//     {};

//   const ratingRows = [5, 4, 3, 2, 1].map((rating) => ({
//     rating,
//     count: getRatingCount(distribution, rating),
//   }));

//   const maxRatingCount = Math.max(
//     ...ratingRows.map((item) => item.count),
//     1
//   );

//   const provider = service.provider || {};

//   const serviceAreas = Array.isArray(service.serviceAreas)
//     ? service.serviceAreas
//     : [];

//   const nextImage = () => {
//     setActiveImage((previous) =>
//       previous === sortedImages.length - 1 ? 0 : previous + 1
//     );
//   };

//   const previousImage = () => {
//     setActiveImage((previous) =>
//       previous === 0 ? sortedImages.length - 1 : previous - 1
//     );
//   };

//   return (
//     <div className="min-h-screen bg-[#FFF7ED] px-4 py-8 sm:px-6 lg:px-10">
//       <div className="mx-auto max-w-7xl">

//         {/* Back navigation */}
//         <Link
//           to="/services"
//           className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:text-orange-600"
//         >
//           <span>←</span>
//           Back to Services
//         </Link>

//         {/* Main two-column section */}
//         <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.85fr_1.15fr]">
// {/* 
        
//           <div className="flex h-full flex-col gap-5">

          
//             {sortedImages.length > 0 && (
//               <div className="relative h-64 shrink-0 overflow-hidden rounded-2xl bg-slate-200 shadow-sm sm:h-72">
//                 <img
//                   src={getImageUrl(currentImage?.imageUrl)}
//                   alt={service.serviceName || "Service"}
//                   className="h-full w-full object-cover"
//                   onError={(event) => {
//                     event.currentTarget.style.display = "none";
//                   }}
//                 />

//                 {sortedImages.length > 1 && (
//                   <>
//                     <button
//                       type="button"
//                       onClick={previousImage}
//                       aria-label="Previous image"
//                       className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//                     >
//                       ‹
//                     </button>

//                     <button
//                       type="button"
//                       onClick={nextImage}
//                       aria-label="Next image"
//                       className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//                     >
//                       ›
//                     </button>

//                     <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
//                       {activeImage + 1} / {sortedImages.length}
//                     </div>
//                   </>
//                 )}
//               </div>
//             )}

          
//             <section className="flex flex-1 flex-col rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Customer Reviews
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Feedback from customers who used this service.
//               </p>

             
//               <div className="mt-5 flex items-center gap-3">
//                 <span className="text-4xl font-extrabold text-slate-900">
//                   {averageRating.toFixed(1)}
//                 </span>

//                 <div>
//                   <div className="text-xl tracking-wide text-amber-500">
//                     ★★★★★
//                   </div>

//                   <p className="text-sm text-slate-500">
//                     {totalReviews}{" "}
//                     {totalReviews === 1 ? "review" : "reviews"}
//                   </p>
//                 </div>
//               </div>

             
//               <div className="mt-6 space-y-3">
//                 {ratingRows.map((item) => {
//                   const percentage =
//                     (item.count / maxRatingCount) * 100;

//                   return (
//                     <div
//                       key={item.rating}
//                       className="flex items-center gap-3"
//                     >
//                       <span className="w-10 shrink-0 text-sm font-medium text-slate-600">
//                         {item.rating} ★
//                       </span>

//                       <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
//                         <div
//                           className="h-full rounded-full bg-amber-400 transition-all"
//                           style={{ width: `${percentage}%` }}
//                         />
//                       </div>

//                       <span className="w-8 text-right text-sm font-medium text-slate-600">
//                         {item.count}
//                       </span>
//                     </div>
//                   );
//                 })}
//               </div>

             
//               <button
//                 type="button"
//                 onClick={() =>
//                   setShowReviews((previous) => !previous)
//                 }
//                 className="mt-auto pt-7"
//               >
//                 <span className="flex w-full items-center justify-center rounded-xl border border-blue-900 px-5 py-3 text-sm font-bold text-blue-900 transition hover:bg-blue-900 hover:text-white">
//                   {showReviews ? "Hide Reviews" : "View Reviews"}
//                 </span>
//               </button>
//             </section>
//           </div> */}
// {/* LEFT COLUMN */}
// <div className="flex h-full flex-col gap-5">

//   {/* Larger Service Image */}
//   {sortedImages.length > 0 && (
//     <div className="relative h-80 shrink-0 overflow-hidden rounded-2xl bg-slate-200 shadow-sm sm:h-96 lg:h-[420px]">
//       <img
//         src={getImageUrl(currentImage?.imageUrl)}
//         alt={service.serviceName || "Service"}
//         className="h-full w-full object-cover"
//         onError={(event) => {
//           event.currentTarget.style.display = "none";
//         }}
//       />

//       {sortedImages.length > 1 && (
//         <>
//           <button
//             type="button"
//             onClick={previousImage}
//             aria-label="Previous image"
//             className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//           >
//             ‹
//           </button>

//           <button
//             type="button"
//             onClick={nextImage}
//             aria-label="Next image"
//             className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//           >
//             ›
//           </button>

//           <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
//             {activeImage + 1} / {sortedImages.length}
//           </div>
//         </>
//       )}
//     </div>
//   )}

//   {/* Customer Reviews Summary */}
//   <section className="flex flex-1 flex-col rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">

//     <h2 className="text-xl font-bold text-slate-900">
//       Customer Reviews
//     </h2>

//     <p className="mt-1 text-sm text-slate-500">
//       Feedback from customers who used this service.
//     </p>

//     <div className="mt-5 flex items-center gap-3">
//       <span className="text-4xl font-extrabold text-slate-900">
//         {averageRating.toFixed(1)}
//       </span>

//       <div>
//         <div className="text-xl tracking-wide text-amber-500">
//           ★★★★★
//         </div>

//         <p className="text-sm text-slate-500">
//           {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
//         </p>
//       </div>
//     </div>

//     {/* Rating Distribution */}
//     <div className="mt-6 space-y-3">
//       {ratingRows.map((item) => {
//         const percentage =
//           (item.count / maxRatingCount) * 100;

//         return (
//           <div
//             key={item.rating}
//             className="flex items-center gap-3"
//           >
//             <span className="w-10 shrink-0 text-sm font-medium text-slate-600">
//               {item.rating} ★
//             </span>

//             <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
//               <div
//                 className="h-full rounded-full bg-amber-400 transition-all"
//                 style={{ width: `${percentage}%` }}
//               />
//             </div>

//             <span className="w-8 text-right text-sm font-medium text-slate-600">
//               {item.count}
//             </span>
//           </div>
//         );
//       })}
//     </div>

//     <button
//       type="button"
//       onClick={() => setShowReviews((previous) => !previous)}
//       className="mt-7 w-full rounded-xl border border-blue-900 px-5 py-3 text-sm font-bold text-blue-900 transition hover:bg-blue-900 hover:text-white"
//     >
//       {showReviews ? "Hide Reviews" : "View Reviews"}
//     </button>

//   </section>
// </div>
//           {/* RIGHT COLUMN */}
//           <section className="flex h-full flex-col rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">

//             {/* Category and availability */}
//             <div className="flex flex-wrap items-center gap-2">
//               {service.category?.name && (
//                 <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
//                   {service.category.name}
//                 </span>
//               )}

//               <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
//                 {provider.availabilityStatus ||
//                   service.availabilityStatus ||
//                   "Availability not specified"}
//               </span>
//             </div>

//             {/* Service name */}
//             <h1 className="mt-5 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
//               {service.serviceName}
//             </h1>

//             {/* Rating */}
//             <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
//               <span className="font-bold text-amber-500">
//                 ★ {averageRating.toFixed(1)}
//               </span>

//               <span className="text-slate-500">
//                 ({totalReviews} reviews)
//               </span>
//             </div>

//             <div className="my-6 border-t border-slate-100" />

//             {/* Description */}
//             <div>
//               <h2 className="text-lg font-bold text-slate-900">
//                 About This Service
//               </h2>

//               <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
//                 {service.description || "No description available."}
//               </p>
//             </div>

//             {/* Pricing */}
//             <div className="mt-6 rounded-xl bg-orange-50 p-5">
//               <p className="text-sm font-medium text-slate-600">
//                 Service Price
//               </p>

//               <p className="mt-1 text-2xl font-extrabold text-blue-900">
//                 {formatPrice(service.price)}
//               </p>

//               {service.pricingDetails && (
//                 <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                   {service.pricingDetails}
//                 </p>
//               )}
//             </div>

//             {/* Service areas */}
//             <div className="mt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Service Areas
//               </h2>

//               <p className="mt-2 text-sm leading-6 text-slate-600">
//                 {service.coverageType === "All Puducherry"
//                   ? "Available across Puducherry."
//                   : serviceAreas.length > 0
//                     ? serviceAreas
//                         .map((area) =>
//                           typeof area === "string"
//                             ? area
//                             : area.name
//                         )
//                         .filter(Boolean)
//                         .join(", ")
//                     : "Service area information not available."}
//               </p>
//             </div>

//             {/* Provider details */}
//             <div className="mt-6 border-t border-slate-100 pt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Service Provider
//               </h2>

//               <div className="mt-4 flex items-center gap-4">
//                 {provider.profileImage ? (
//                   <img
//                     src={getImageUrl(provider.profileImage)}
//                     alt={provider.name || "Provider"}
//                     className="h-14 w-14 rounded-full object-cover"
//                   />
//                 ) : (
//                   <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-blue-900">
//                     {(provider.name || "P").charAt(0).toUpperCase()}
//                   </div>
//                 )}

//                 <div>
//                   <h3 className="font-bold text-slate-900">
//                     {provider.name || "Service Provider"}
//                   </h3>

//                   {provider.experience !== undefined && (
//                     <p className="mt-1 text-sm text-slate-500">
//                       {provider.experience} years experience
//                     </p>
//                   )}
//                 </div>
//               </div>

//               {provider.description && (
//                 <p className="mt-3 text-sm leading-6 text-slate-600">
//                   {provider.description}
//                 </p>
//               )}
//             </div>

//             {/* Contact Provider */}
//             <div className="mt-auto border-t border-slate-100 pt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Contact Provider
//               </h2>

//               {provider.phone ? (
//                 <div className="mt-4 rounded-xl bg-blue-50 p-5">
//                   <div className="flex items-center gap-3">
//                     <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue-900">
//                       <span className="text-xl">☎</span>
//                     </div>

//                     <div>
//                       <p className="text-xs font-medium text-slate-500">
//                         Provider Phone Number
//                       </p>

//                       <p className="mt-1 text-xl font-bold tracking-wide text-slate-900">
//                         {provider.phone}
//                       </p>
//                     </div>
//                   </div>

//                   <a
//                     href={`tel:${provider.phone}`}
//                     className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
//                   >
//                     <span>☎</span>
//                     Call Provider
//                   </a>
//                 </div>
//               ) : (
//                 <p className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
//                   Contact information not available.
//                 </p>
//               )}
//             </div>
//           </section>
//         </div>

//         {/* Separate full-width Customer Reviews */}
//         {showReviews && (
//           <section className="mt-6 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">
//             <div className="flex flex-wrap items-center justify-between gap-3">
//               <div>
//                 <h2 className="text-xl font-bold text-slate-900">
//                   Customer Reviews
//                 </h2>

//                 <p className="mt-1 text-sm text-slate-500">
//                   Feedback from customers who used this service.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowReviews(false)}
//                 className="rounded-xl border border-blue-900 px-4 py-2 text-sm font-semibold text-blue-900 transition hover:bg-blue-900 hover:text-white"
//               >
//                 Hide Reviews
//               </button>
//             </div>

//             {reviews.length === 0 ? (
//               <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
//                 No customer reviews available yet.
//               </p>
//             ) : (
//               <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
//                 {reviews.map((review, index) => (
//                   <article
//                     key={review._id || index}
//                     className="rounded-xl border border-slate-100 bg-slate-50 p-5"
//                   >
//                     <div className="flex flex-wrap items-start justify-between gap-2">
//                       <div>
//                         <h3 className="font-semibold text-slate-900">
//                           {review.customerName || "Customer"}
//                         </h3>

//                         <p className="mt-1 text-xs text-slate-500">
//                           {formatDate(review.createdAt)}
//                         </p>
//                       </div>

//                       <span className="rounded-lg bg-amber-50 px-3 py-1 text-sm font-bold text-amber-600">
//                         ★ {Number(review.rating || 0).toFixed(1)}
//                       </span>
//                     </div>

//                     <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                       {review.comment || "No comment provided."}
//                     </p>
//                   </article>
//                 ))}
//               </div>
//             )}
//           </section>
//         )}
//       </div>
//     </div>
//   );
// }

// export default ServiceDetails;











// import { useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const getImageUrl = (imageUrl) => {
//   if (!imageUrl) return "";

//   if (
//     imageUrl.startsWith("http://") ||
//     imageUrl.startsWith("https://")
//   ) {
//     return imageUrl;
//   }

//   return `${API_BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
// };

// const formatDate = (date) => {
//   if (!date) return "Date unavailable";

//   return new Date(date).toLocaleDateString("en-IN", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatPrice = (price) => {
//   if (price === undefined || price === null || price === "") {
//     return "Contact provider";
//   }

//   return `₹${Number(price).toLocaleString("en-IN")}`;
// };

// const getRatingCount = (distribution, rating) => {
//   if (!distribution) return 0;

//   if (Array.isArray(distribution)) {
//     const item = distribution.find(
//       (entry) => Number(entry.rating || entry._id) === rating
//     );

//     return Number(item?.count || item?.total || 0);
//   }

//   return Number(
//     distribution[rating] ??
//     distribution[String(rating)] ??
//     distribution[`${rating}Star`] ??
//     0
//   );
// };

// function ServiceDetails() {
//   const { id } = useParams();

//   const [service, setService] = useState(null);
//   const [reviews, setReviews] = useState([]);
//   const [ratingSummary, setRatingSummary] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [showReviews, setShowReviews] = useState(false);
//   const [activeImage, setActiveImage] = useState(0);

//   useEffect(() => {
//     const fetchServiceDetails = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await fetch(
//           `${API_BASE_URL}/api/services/${id}`
//         );

//         const data = await response.json();

//         if (!response.ok || !data.success) {
//           throw new Error(
//             data.message || "Unable to load service details."
//           );
//         }

//         setService(data.service || null);
//         setReviews(data.reviews || []);
//         setRatingSummary(data.ratingSummary || null);
//         setActiveImage(0);
//         setShowReviews(false);
//       } catch (err) {
//         setError(err.message || "Something went wrong.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchServiceDetails();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-[#FFF7ED] px-4 py-20 text-center">
//         <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-900 border-t-transparent" />

//         <p className="mt-4 text-sm font-medium text-slate-600">
//           Loading service details...
//         </p>
//       </div>
//     );
//   }

//   if (error || !service) {
//     return (
//       <div className="min-h-screen bg-[#FFF7ED] px-4 py-20">
//         <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
//           <h2 className="text-xl font-bold text-slate-900">
//             Service not found
//           </h2>

//           <p className="mt-2 text-sm text-slate-600">
//             {error || "This service is not available."}
//           </p>

//           <Link
//             to="/services"
//             className="mt-6 inline-flex rounded-xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
//           >
//             Back to Services
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   const images = (service.images || []).filter(
//     (image) => image?.imageUrl
//   );

//   const sortedImages = [
//     ...images.filter((image) => image.isMain),
//     ...images.filter((image) => !image.isMain),
//   ];

//   const currentImage = sortedImages[activeImage];

//   const averageRating = Number(
//     ratingSummary?.averageRating ??
//     ratingSummary?.average ??
//     service.averageRating ??
//     0
//   );

//   const totalReviews = Number(
//     ratingSummary?.totalReviews ??
//     ratingSummary?.total ??
//     service.totalReviews ??
//     reviews.length
//   );

//   const distribution =
//     ratingSummary?.ratingDistribution ??
//     ratingSummary?.distribution ??
//     ratingSummary?.ratings ??
//     {};

//   const ratingRows = [5, 4, 3, 2, 1].map((rating) => ({
//     rating,
//     count: getRatingCount(distribution, rating),
//   }));

//   const maxRatingCount = Math.max(
//     ...ratingRows.map((item) => item.count),
//     1
//   );

//   const provider = service.provider || {};

//   const providerId =
//     typeof provider === "string"
//       ? provider
//       : provider._id || provider.id || "";

//   const serviceAreas = Array.isArray(service.serviceAreas)
//     ? service.serviceAreas
//     : [];

//   const nextImage = () => {
//     setActiveImage((previous) =>
//       previous === sortedImages.length - 1 ? 0 : previous + 1
//     );
//   };

//   const previousImage = () => {
//     setActiveImage((previous) =>
//       previous === 0 ? sortedImages.length - 1 : previous - 1
//     );
//   };

//   return (
//     <div className="min-h-screen bg-[#FFF7ED] px-4 py-8 sm:px-6 lg:px-10">
//       <div className="mx-auto max-w-7xl">

//         {/* Back navigation */}
//         <Link
//           to="/services"
//           className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:text-orange-600"
//         >
//           <span>←</span>
//           Back to Services
//         </Link>

//         {/* Main two-column section */}
//         <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.85fr_1.15fr]">

//           {/* LEFT COLUMN */}
//           <div className="flex h-full flex-col gap-5">

//             {/* Service Images */}
//             {sortedImages.length > 0 && (
//               <div className="relative h-80 shrink-0 overflow-hidden rounded-2xl bg-slate-200 shadow-sm sm:h-96 lg:h-[420px]">
//                 <img
//                   src={getImageUrl(currentImage?.imageUrl)}
//                   alt={service.serviceName || "Service"}
//                   className="h-full w-full object-cover"
//                   onError={(event) => {
//                     event.currentTarget.style.display = "none";
//                   }}
//                 />

//                 {sortedImages.length > 1 && (
//                   <>
//                     <button
//                       type="button"
//                       onClick={previousImage}
//                       aria-label="Previous image"
//                       className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//                     >
//                       ‹
//                     </button>

//                     <button
//                       type="button"
//                       onClick={nextImage}
//                       aria-label="Next image"
//                       className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-slate-900 shadow hover:bg-white"
//                     >
//                       ›
//                     </button>

//                     <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
//                       {activeImage + 1} / {sortedImages.length}
//                     </div>
//                   </>
//                 )}
//               </div>
//             )}

//             {/* Customer Reviews Summary */}
//             <section className="flex flex-1 flex-col rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Customer Reviews
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Feedback from customers who used this service.
//               </p>

//               <div className="mt-5 flex items-center gap-3">
//                 <span className="text-4xl font-extrabold text-slate-900">
//                   {averageRating.toFixed(1)}
//                 </span>

//                 <div>
//                   <div className="text-xl tracking-wide text-amber-500">
//                     ★★★★★
//                   </div>

//                   <p className="text-sm text-slate-500">
//                     {totalReviews}{" "}
//                     {totalReviews === 1 ? "review" : "reviews"}
//                   </p>
//                 </div>
//               </div>

//               {/* Rating Distribution */}
//               <div className="mt-6 space-y-3">
//                 {ratingRows.map((item) => {
//                   const percentage =
//                     (item.count / maxRatingCount) * 100;

//                   return (
//                     <div
//                       key={item.rating}
//                       className="flex items-center gap-3"
//                     >
//                       <span className="w-10 shrink-0 text-sm font-medium text-slate-600">
//                         {item.rating} ★
//                       </span>

//                       <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
//                         <div
//                           className="h-full rounded-full bg-amber-400 transition-all"
//                           style={{ width: `${percentage}%` }}
//                         />
//                       </div>

//                       <span className="w-8 text-right text-sm font-medium text-slate-600">
//                         {item.count}
//                       </span>
//                     </div>
//                   );
//                 })}
//               </div>

//               <button
//                 type="button"
//                 onClick={() =>
//                   setShowReviews((previous) => !previous)
//                 }
//                 className="mt-7 w-full rounded-xl border border-blue-900 px-5 py-3 text-sm font-bold text-blue-900 transition hover:bg-blue-900 hover:text-white"
//               >
//                 {showReviews ? "Hide Reviews" : "View Reviews"}
//               </button>
//             </section>
//           </div>

//           {/* RIGHT COLUMN */}
//           <section className="flex h-full flex-col rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">

//             {/* Category and availability */}
//             <div className="flex flex-wrap items-center gap-2">
//               {service.category?.name && (
//                 <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">
//                   {service.category.name}
//                 </span>
//               )}

//               <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
//                 {provider.availabilityStatus ||
//                   service.availabilityStatus ||
//                   "Availability not specified"}
//               </span>
//             </div>

//             {/* Service name */}
//             <h1 className="mt-5 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
//               {service.serviceName}
//             </h1>

//             {/* Rating */}
//             <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
//               <span className="font-bold text-amber-500">
//                 ★ {averageRating.toFixed(1)}
//               </span>

//               <span className="text-slate-500">
//                 ({totalReviews} reviews)
//               </span>
//             </div>

//             <div className="my-6 border-t border-slate-100" />

//             {/* Description */}
//             <div>
//               <h2 className="text-lg font-bold text-slate-900">
//                 About This Service
//               </h2>

//               <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
//                 {service.description || "No description available."}
//               </p>
//             </div>

//             {/* Pricing */}
//             <div className="mt-6 rounded-xl bg-orange-50 p-5">
//               <p className="text-sm font-medium text-slate-600">
//                 Service Price
//               </p>

//               <p className="mt-1 text-2xl font-extrabold text-blue-900">
//                 {formatPrice(service.price)}
//               </p>

//               {service.pricingDetails && (
//                 <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                   {service.pricingDetails}
//                 </p>
//               )}
//             </div>

//             {/* Service areas */}
//             <div className="mt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Service Areas
//               </h2>

//               <p className="mt-2 text-sm leading-6 text-slate-600">
//                 {service.coverageType === "All Puducherry"
//                   ? "Available across Puducherry."
//                   : serviceAreas.length > 0
//                     ? serviceAreas
//                         .map((area) =>
//                           typeof area === "string"
//                             ? area
//                             : area.name
//                         )
//                         .filter(Boolean)
//                         .join(", ")
//                     : "Service area information not available."}
//               </p>
//             </div>

//             {/* Provider details */}
//             <div className="mt-6 border-t border-slate-100 pt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Service Provider
//               </h2>

//               <div className="mt-4 flex items-center gap-4">
//                 {provider.profileImage ? (
//                   <img
//                     src={getImageUrl(provider.profileImage)}
//                     alt={provider.name || "Provider"}
//                     className="h-14 w-14 rounded-full object-cover"
//                   />
//                 ) : (
//                   <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-blue-900">
//                     {(provider.name || "P").charAt(0).toUpperCase()}
//                   </div>
//                 )}

//                 <div>
//                   <h3 className="font-bold text-slate-900">
//                     {provider.name || "Service Provider"}
//                   </h3>

//                   {provider.experience !== undefined && (
//                     <p className="mt-1 text-sm text-slate-500">
//                       {provider.experience} years experience
//                     </p>
//                   )}
//                 </div>
//               </div>

//               {provider.description && (
//                 <p className="mt-3 text-sm leading-6 text-slate-600">
//                   {provider.description}
//                 </p>
//               )}

//               {/* View Provider Profile */}
//               {providerId && (
//                 <Link
//                   to={`/provider/${providerId}`}
//                   className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-900 transition hover:text-orange-600"
//                 >
//                   View Provider Profile
//                   <span>→</span>
//                 </Link>
//               )}
//             </div>

//             {/* Contact Provider */}
//             <div className="mt-auto border-t border-slate-100 pt-6">
//               <h2 className="text-lg font-bold text-slate-900">
//                 Contact Provider
//               </h2>

//               {provider.phone ? (
//                 <div className="mt-4 rounded-xl bg-blue-50 p-5">
//                   <div className="flex items-center gap-3">
//                     <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-blue-900">
//                       <span className="text-xl">☎</span>
//                     </div>

//                     <div>
//                       <p className="text-xs font-medium text-slate-500">
//                         Provider Phone Number
//                       </p>

//                       <p className="mt-1 text-xl font-bold tracking-wide text-slate-900">
//                         {provider.phone}
//                       </p>
//                     </div>
//                   </div>

//                   <a
//                     href={`tel:${provider.phone}`}
//                     className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
//                   >
//                     <span>☎</span>
//                     Call Provider
//                   </a>
//                 </div>
//               ) : (
//                 <p className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
//                   Contact information not available.
//                 </p>
//               )}
//             </div>
//           </section>
//         </div>

//         {/* Separate full-width Customer Reviews */}
//         {showReviews && (
//           <section className="mt-6 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">
//             <div className="flex flex-wrap items-center justify-between gap-3">
//               <div>
//                 <h2 className="text-xl font-bold text-slate-900">
//                   Customer Reviews
//                 </h2>

//                 <p className="mt-1 text-sm text-slate-500">
//                   Feedback from customers who used this service.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowReviews(false)}
//                 className="rounded-xl border border-blue-900 px-4 py-2 text-sm font-semibold text-blue-900 transition hover:bg-blue-900 hover:text-white"
//               >
//                 Hide Reviews
//               </button>
//             </div>

//             {reviews.length === 0 ? (
//               <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
//                 No customer reviews available yet.
//               </p>
//             ) : (
//               <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
//                 {reviews.map((review, index) => (
//                   <article
//                     key={review._id || index}
//                     className="rounded-xl border border-slate-100 bg-slate-50 p-5"
//                   >
//                     <div className="flex flex-wrap items-start justify-between gap-2">
//                       <div>
//                         <h3 className="font-semibold text-slate-900">
//                           {review.customerName || "Customer"}
//                         </h3>

//                         <p className="mt-1 text-xs text-slate-500">
//                           {formatDate(review.createdAt)}
//                         </p>
//                       </div>

//                       <span className="rounded-lg bg-amber-50 px-3 py-1 text-sm font-bold text-amber-600">
//                         ★ {Number(review.rating || 0).toFixed(1)}
//                       </span>
//                     </div>

//                     <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
//                       {review.comment || "No comment provided."}
//                     </p>
//                   </article>
//                 ))}
//               </div>
//             )}
//           </section>
//         )}
//       </div>
//     </div>
//   );
// }

// export default ServiceDetails;








// import { useCallback, useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const getImageUrl = (imageUrl) => {
//   if (!imageUrl) return "";

//   if (
//     imageUrl.startsWith("http://") ||
//     imageUrl.startsWith("https://")
//   ) {
//     return imageUrl;
//   }

//   return `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
// };

// const formatPrice = (service) => {
//   if (service.price === undefined || service.price === null) {
//     return "Price not specified";
//   }

//   const price = `₹${Number(service.price).toLocaleString("en-IN")}`;

//   if (service.priceType === "Negotiable") return `${price} - Negotiable`;
//   if (service.priceType === "Starting From") return `Starting from ${price}`;
//   if (service.priceType === "Per Hour") return `${price} / hour`;
//   if (service.priceType === "Per Day") return `${price} / day`;

//   return price;
// };

// const StarRating = ({ rating = 0, size = "text-lg" }) => (
//   <span className={`${size} text-amber-400`}>
//     {Array.from({ length: 5 }, (_, index) => (
//       <span key={index}>
//         {index < Math.round(Number(rating)) ? "★" : "☆"}
//       </span>
//     ))}
//   </span>
// );

// function ServiceDetails() {
//   const { id } = useParams();

//   const [service, setService] = useState(null);
//   const [reviews, setReviews] = useState([]);
//   const [ratingSummary, setRatingSummary] = useState({
//     totalReviews: 0,
//     averageRating: 0,
//     ratingDistribution: {},
//   });

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [selectedImage, setSelectedImage] = useState(0);

//   // Reviews list and review form have separate controls.
//   const [showReviews, setShowReviews] = useState(false);
//   const [showReviewForm, setShowReviewForm] = useState(false);

//   const [customerName, setCustomerName] = useState("");
//   const [reviewRating, setReviewRating] = useState(5);
//   const [reviewComment, setReviewComment] = useState("");
//   const [website, setWebsite] = useState("");

//   const [submittingReview, setSubmittingReview] = useState(false);
//   const [reviewMessage, setReviewMessage] = useState("");
//   const [reviewError, setReviewError] = useState("");
//   const [managementToken, setManagementToken] = useState("");

//   const fetchReviews = useCallback(async () => {
//     try {
//       const response = await fetch(
//         `${API_BASE_URL}/api/reviews/Service/${id}?sort=newest&page=1&limit=50`
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Unable to load reviews.");
//       }

//       setReviews(data.reviews || []);

//       setRatingSummary(
//         data.summary || {
//           totalReviews: 0,
//           averageRating: 0,
//           ratingDistribution: {},
//         }
//       );
//     } catch (err) {
//       console.error("Review loading error:", err);
//     }
//   }, [id]);

//   const fetchService = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await fetch(
//         `${API_BASE_URL}/api/services/${id}`
//       );

//       const data = await response.json();

//       if (!response.ok || !data.success) {
//         throw new Error(data.message || "Unable to load service details.");
//       }

//       setService(data.service);
//       setReviews(data.reviews || []);

//       setRatingSummary(
//         data.ratingSummary || {
//           totalReviews: 0,
//           averageRating: 0,
//           ratingDistribution: {},
//         }
//       );
//     } catch (err) {
//       setError(err.message || "Something went wrong.");
//     } finally {
//       setLoading(false);
//     }
//   }, [id]);

//   useEffect(() => {
//     fetchService();
//   }, [fetchService]);

//   const handleSubmitReview = async (event) => {
//     event.preventDefault();

//     setReviewError("");
//     setReviewMessage("");
//     setManagementToken("");

//     if (!reviewComment.trim()) {
//       setReviewError("Please enter your review.");
//       return;
//     }

//     if (reviewComment.trim().length > 1000) {
//       setReviewError("Your review cannot exceed 1000 characters.");
//       return;
//     }

//     try {
//       setSubmittingReview(true);

//       const response = await fetch(`${API_BASE_URL}/api/reviews`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           targetType: "Service",
//           targetId: id,
//           customerName: customerName.trim(),
//           rating: reviewRating,
//           comment: reviewComment.trim(),
//           website,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok || !data.success) {
//         throw new Error(data.message || "Unable to submit your review.");
//       }

//       setReviewMessage("Your review was submitted successfully.");

//       if (data.managementToken) {
//         setManagementToken(data.managementToken);
//       }

//       setCustomerName("");
//       setReviewRating(5);
//       setReviewComment("");
//       setWebsite("");

//       await fetchReviews();
//     } catch (err) {
//       setReviewError(err.message || "Unable to submit your review.");
//     } finally {
//       setSubmittingReview(false);
//     }
//   };

//   const copyManagementToken = async () => {
//     try {
//       await navigator.clipboard.writeText(managementToken);
//       setReviewMessage("Management token copied successfully.");
//     } catch {
//       setReviewError("Unable to copy the token. Please copy it manually.");
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
//       </div>
//     );
//   }

//   if (error || !service) {
//     return (
//       <div className="mx-auto max-w-4xl px-4 py-20 text-center">
//         <h2 className="text-2xl font-bold text-slate-900">
//           Service Not Found
//         </h2>
//         <p className="mt-3 text-slate-600">
//           {error || "This service is not available."}
//         </p>
//         <Link
//           to="/services"
//           className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
//         >
//           Back to Services
//         </Link>
//       </div>
//     );
//   }

//   const provider = service.provider || {};

//   const providerId =
//     typeof provider === "string"
//       ? provider
//       : provider._id || provider.id || "";

//   const providerName =
//     typeof provider === "object"
//       ? provider.name || "Service Provider"
//       : "Service Provider";

//   const providerPhone =
//     typeof provider === "object" ? provider.phone || "" : "";

//   const providerDescription =
//     typeof provider === "object" ? provider.description || "" : "";

//   const images = (service.images || [])
//     .map((image) => getImageUrl(image.imageUrl || image.url))
//     .filter(Boolean);

//   const mainImageIndex = (service.images || []).findIndex(
//     (image) => image.isMain
//   );

//   const displayImage =
//     images[selectedImage] ||
//     images[mainImageIndex >= 0 ? mainImageIndex : 0] ||
//     "";

//   const distribution = ratingSummary.ratingDistribution || {};

//   return (
//     <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-[1400px]">

//         <Link
//           to="/services"
//           className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
//         >
//           ← Back to Services
//         </Link>

//         {/* Service information */}
//         <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">

//           {/* Left column */}
//           <div className="space-y-6">

//             {/* Service image */}
//             <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//               <div className="flex h-[320px] items-center justify-center bg-slate-100 sm:h-[420px]">
//                 {displayImage ? (
//                   <img
//                     src={displayImage}
//                     alt={service.serviceName}
//                     className="h-full w-full object-cover"
//                   />
//                 ) : (
//                   <div className="text-center text-slate-400">
//                     <span className="text-5xl">⌂</span>
//                     <p className="mt-2">No service image available</p>
//                   </div>
//                 )}
//               </div>

//               {images.length > 1 && (
//                 <div className="flex gap-3 overflow-x-auto p-4">
//                   {images.map((image, index) => (
//                     <button
//                       key={index}
//                       type="button"
//                       onClick={() => setSelectedImage(index)}
//                       className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
//                         selectedImage === index
//                           ? "border-blue-600"
//                           : "border-transparent"
//                       }`}
//                     >
//                       <img
//                         src={image}
//                         alt={`Service image ${index + 1}`}
//                         className="h-full w-full object-cover"
//                       />
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* Rating summary */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Customer Reviews
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Feedback from customers who used this service.
//               </p>

//               <div className="mt-5 flex flex-wrap items-center gap-4">
//                 <span className="text-4xl font-bold text-slate-900">
//                   {Number(ratingSummary.averageRating || 0).toFixed(1)}
//                 </span>

//                 <div>
//                   <StarRating rating={ratingSummary.averageRating} />
//                   <p className="mt-1 text-sm text-slate-500">
//                     {ratingSummary.totalReviews || 0} reviews
//                   </p>
//                 </div>
//               </div>

//               <div className="mt-6 space-y-3">
//                 {[5, 4, 3, 2, 1].map((star) => {
//                   const count = Number(
//                     distribution[star] ??
//                     distribution[String(star)] ??
//                     0
//                   );

//                   const total = Number(ratingSummary.totalReviews || 0);

//                   const percentage =
//                     total > 0 ? (count / total) * 100 : 0;

//                   return (
//                     <div
//                       key={star}
//                       className="flex items-center gap-3 text-sm"
//                     >
//                       <span className="w-8 text-slate-600">
//                         {star} ★
//                       </span>

//                       <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
//                         <div
//                           className="h-full rounded-full bg-amber-400"
//                           style={{ width: `${percentage}%` }}
//                         />
//                       </div>

//                       <span className="w-8 text-right text-slate-500">
//                         {count}
//                       </span>
//                     </div>
//                   );
//                 })}
//               </div>

//               {/* Only expands/collapses the review list */}
//               <button
//                 type="button"
//                 onClick={() => setShowReviews((previous) => !previous)}
//                 className="mt-6 w-full rounded-xl border border-blue-600 px-5 py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
//               >
//                 {showReviews ? "Hide Reviews" : "View Reviews"}
//               </button>
//             </div>
//           </div>

//           {/* Right column */}
//           <div className="space-y-6">

//             {/* Service details */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
//               <div className="mb-4 flex flex-wrap items-center gap-3">
//                 <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
//                   {service.category?.name || service.categoryName || "Service"}
//                 </span>

//                 {service.availabilityStatus && (
//                   <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
//                     {service.availabilityStatus}
//                   </span>
//                 )}
//               </div>

//               <h1 className="text-3xl font-bold text-slate-900">
//                 {service.serviceName}
//               </h1>

//               <p className="mt-5 leading-7 text-slate-600">
//                 {service.description}
//               </p>

//               <div className="mt-7 border-t border-slate-100 pt-6">
//                 <p className="text-sm font-medium text-slate-500">
//                   Service Price
//                 </p>

//                 <p className="mt-2 text-3xl font-bold text-blue-700">
//                   {formatPrice(service)}
//                 </p>
//               </div>

//               <div className="mt-7 border-t border-slate-100 pt-6">
//                 <h3 className="font-bold text-slate-900">
//                   Service Areas
//                 </h3>

//                 <div className="mt-3 flex flex-wrap gap-2">
//                   {service.coverageType === "All Puducherry" ? (
//                     <span className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700">
//                       All Puducherry
//                     </span>
//                   ) : (
//                     (service.areas || []).map((area, index) => (
//                       <span
//                         key={area._id || area.id || index}
//                         className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700"
//                       >
//                         {area.name || area}
//                       </span>
//                     ))
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Provider details */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Service Provider
//               </h2>

//               <h3 className="mt-4 text-lg font-semibold text-slate-800">
//                 {providerName}
//               </h3>

//               {providerDescription && (
//                 <p className="mt-2 leading-6 text-slate-600">
//                   {providerDescription}
//                 </p>
//               )}

//               {providerId && (
//                 <Link
//                   to={`/provider/${providerId}`}
//                   className="mt-4 inline-flex font-semibold text-blue-600 hover:text-blue-800"
//                 >
//                   View Provider Profile →
//                 </Link>
//               )}

//               <div className="mt-6 border-t border-slate-100 pt-5">
//                 <h3 className="font-bold text-slate-900">
//                   Contact Provider
//                 </h3>

//                 {providerPhone ? (
//                   <>
//                     <p className="mt-3 text-lg font-semibold text-slate-700">
//                       {providerPhone}
//                     </p>

//                     <a
//                       href={`tel:${providerPhone}`}
//                       className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
//                     >
//                       Call Provider
//                     </a>
//                   </>
//                 ) : (
//                   <p className="mt-3 text-sm text-slate-500">
//                     Phone number is not available.
//                   </p>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Expanded reviews list */}
//         {showReviews && (
//           <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
//             <h2 className="text-2xl font-bold text-slate-900">
//               Customer Reviews
//             </h2>

//             <p className="mt-2 text-sm text-slate-500">
//               Read feedback from customers about this service.
//             </p>

//             {reviews.length > 0 ? (
//               <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
//                 {reviews.map((review) => (
//                   <article
//                     key={review._id}
//                     className="rounded-xl border border-slate-200 p-5"
//                   >
//                     <div className="flex flex-wrap items-center justify-between gap-3">
//                       <h3 className="font-semibold text-slate-900">
//                         {review.customerName || "Anonymous"}
//                       </h3>

//                       <StarRating rating={review.rating} />
//                     </div>

//                     <p className="mt-3 leading-6 text-slate-600">
//                       {review.comment}
//                     </p>

//                     {review.createdAt && (
//                       <p className="mt-4 text-xs text-slate-400">
//                         {new Date(review.createdAt).toLocaleDateString()}
//                       </p>
//                     )}
//                   </article>
//                 ))}
//               </div>
//             ) : (
//               <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
//                 <p className="font-medium text-slate-600">
//                   No reviews yet.
//                 </p>
//                 <p className="mt-1 text-sm text-slate-500">
//                   Be the first customer to review this service.
//                 </p>
//               </div>
//             )}
//           </section>
//         )}

//         {/* Separate Write a Review section */}
//         <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
//           <div className="flex flex-wrap items-center justify-between gap-4">
//             <div>
//               <h2 className="text-xl font-bold text-slate-900">
//                 Share Your Experience
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Help other customers by writing a review.
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={() => {
//                 setShowReviewForm((previous) => !previous);
//                 setReviewError("");
//               }}
//               className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
//             >
//               {showReviewForm ? "Cancel Review" : "Write a Review"}
//             </button>
//           </div>

//           {showReviewForm && (
//             <form
//               onSubmit={handleSubmitReview}
//               className="mt-7 space-y-5 border-t border-slate-100 pt-6"
//             >
//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Your Name (Optional)
//                 </label>

//                 <input
//                   type="text"
//                   value={customerName}
//                   onChange={(event) => setCustomerName(event.target.value)}
//                   maxLength={80}
//                   placeholder="Enter your name"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Your Rating
//                 </label>

//                 <div className="flex gap-2">
//                   {[1, 2, 3, 4, 5].map((star) => (
//                     <button
//                       key={star}
//                       type="button"
//                       onClick={() => setReviewRating(star)}
//                       className={`text-3xl transition ${
//                         star <= reviewRating
//                           ? "text-amber-400"
//                           : "text-slate-300"
//                       }`}
//                       aria-label={`Rate ${star} out of 5`}
//                     >
//                       ★
//                     </button>
//                   ))}
//                 </div>

//                 <p className="mt-1 text-sm text-slate-500">
//                   {reviewRating} out of 5 stars
//                 </p>
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Your Review
//                 </label>

//                 <textarea
//                   value={reviewComment}
//                   onChange={(event) => setReviewComment(event.target.value)}
//                   rows={5}
//                   maxLength={1000}
//                   required
//                   placeholder="Write about your experience with this service..."
//                   className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />

//                 <p className="mt-1 text-right text-xs text-slate-400">
//                   {reviewComment.length}/1000
//                 </p>
//               </div>

//               {/* Honeypot field */}
//               <div className="hidden" aria-hidden="true">
//                 <label htmlFor="review-website">Website</label>
//                 <input
//                   id="review-website"
//                   type="text"
//                   tabIndex={-1}
//                   autoComplete="off"
//                   value={website}
//                   onChange={(event) => setWebsite(event.target.value)}
//                 />
//               </div>

//               {reviewError && (
//                 <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
//                   {reviewError}
//                 </p>
//               )}

//               {reviewMessage && (
//                 <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
//                   {reviewMessage}
//                 </p>
//               )}

//               <button
//                 type="submit"
//                 disabled={submittingReview}
//                 className="w-full rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
//               >
//                 {submittingReview ? "Submitting..." : "Submit Review"}
//               </button>

//               {/* Token appears only after successful submission */}
//               {managementToken && (
//                 <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
//                   <h3 className="font-bold text-amber-900">
//                     Save Your Review Management Token
//                   </h3>

//                   <p className="mt-2 text-sm leading-6 text-amber-800">
//                     This private token is required if you want to edit or
//                     delete your review later. Save it somewhere safe.
//                     It will not be shown again after you leave this page.
//                   </p>

//                   <div className="mt-4 flex flex-col gap-3 sm:flex-row">
//                     <input
//                       type="text"
//                       readOnly
//                       value={managementToken}
//                       className="min-w-0 flex-1 rounded-lg border border-amber-300 bg-white px-3 py-3 text-sm text-slate-700"
//                     />

//                     <button
//                       type="button"
//                       onClick={copyManagementToken}
//                       className="rounded-lg bg-amber-600 px-5 py-3 font-semibold text-white hover:bg-amber-700"
//                     >
//                       Copy Token
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </form>
//           )}
//         </section>
//       </div>
//     </main>
//   );
// }

// export default ServiceDetails;







// import { useCallback, useEffect, useState } from "react";
// import { Link, useParams } from "react-router-dom";

// const API_BASE_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:5000";

// const getImageUrl = (imageUrl) => {
//   if (!imageUrl) return "";

//   if (
//     imageUrl.startsWith("http://") ||
//     imageUrl.startsWith("https://")
//   ) {
//     return imageUrl;
//   }

//   return `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
// };

// const formatPrice = (service) => {
//   if (service.price === undefined || service.price === null) {
//     return "Price not specified";
//   }

//   const price = `₹${Number(service.price).toLocaleString("en-IN")}`;

//   if (service.priceType === "Negotiable") return `${price} - Negotiable`;
//   if (service.priceType === "Starting From") return `Starting from ${price}`;
//   if (service.priceType === "Per Hour") return `${price} / hour`;
//   if (service.priceType === "Per Day") return `${price} / day`;

//   return price;
// };

// const StarRating = ({ rating = 0, size = "text-lg" }) => (
//   <span className={`${size} text-amber-400`}>
//     {Array.from({ length: 5 }, (_, index) => (
//       <span key={index}>
//         {index < Math.round(Number(rating)) ? "★" : "☆"}
//       </span>
//     ))}
//   </span>
// );

// function ServiceDetails() {
//   const { id } = useParams();

//   const [service, setService] = useState(null);
//   const [reviews, setReviews] = useState([]);

//   const [ratingSummary, setRatingSummary] = useState({
//     totalReviews: 0,
//     averageRating: 0,
//     ratingDistribution: {},
//   });

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [selectedImage, setSelectedImage] = useState(0);

//   const [showReviews, setShowReviews] = useState(false);
//   const [showReviewForm, setShowReviewForm] = useState(false);

//   const [customerName, setCustomerName] = useState("");
//   const [reviewRating, setReviewRating] = useState(5);
//   const [reviewComment, setReviewComment] = useState("");
//   const [website, setWebsite] = useState("");

//   const [submittingReview, setSubmittingReview] = useState(false);
//   const [reviewMessage, setReviewMessage] = useState("");
//   const [reviewError, setReviewError] = useState("");

//   // Fetch reviews and rating summary
//   const fetchReviews = useCallback(async () => {
//     try {
//       const response = await fetch(
//         `${API_BASE_URL}/api/reviews/Service/${id}?sort=newest&page=1&limit=50`
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || "Unable to load reviews.");
//       }

//       setReviews(data.reviews || []);

//       setRatingSummary(
//         data.summary || {
//           totalReviews: 0,
//           averageRating: 0,
//           ratingDistribution: {},
//         }
//       );
//     } catch (err) {
//       console.error("Review loading error:", err);
//     }
//   }, [id]);

//   // Fetch service details
//   const fetchService = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await fetch(
//         `${API_BASE_URL}/api/services/${id}`
//       );

//       const data = await response.json();

//       if (!response.ok || !data.success) {
//         throw new Error(data.message || "Unable to load service details.");
//       }

//       setService(data.service);
//       setReviews(data.reviews || []);

//       setRatingSummary(
//         data.ratingSummary || {
//           totalReviews: 0,
//           averageRating: 0,
//           ratingDistribution: {},
//         }
//       );
//     } catch (err) {
//       setError(err.message || "Something went wrong.");
//     } finally {
//       setLoading(false);
//     }
//   }, [id]);

//   useEffect(() => {
//     fetchService();
//   }, [fetchService]);

//   // Submit customer review
//   const handleSubmitReview = async (event) => {
//     event.preventDefault();

//     setReviewError("");
//     setReviewMessage("");

//     if (!reviewComment.trim()) {
//       setReviewError("Please enter your review.");
//       return;
//     }

//     if (reviewComment.trim().length > 1000) {
//       setReviewError("Your review cannot exceed 1000 characters.");
//       return;
//     }

//     try {
//       setSubmittingReview(true);

//       const response = await fetch(`${API_BASE_URL}/api/reviews`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           targetType: "Service",
//           targetId: id,
//           customerName: customerName.trim(),
//           rating: reviewRating,
//           comment: reviewComment.trim(),
//           website,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok || !data.success) {
//         throw new Error(data.message || "Unable to submit your review.");
//       }

//       setReviewMessage("Your review was submitted successfully.");

//       setCustomerName("");
//       setReviewRating(5);
//       setReviewComment("");
//       setWebsite("");

//       await fetchReviews();

//     } catch (err) {
//       setReviewError(err.message || "Unable to submit your review.");
//     } finally {
//       setSubmittingReview(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
//       </div>
//     );
//   }

//   if (error || !service) {
//     return (
//       <div className="mx-auto max-w-4xl px-4 py-20 text-center">
//         <h2 className="text-2xl font-bold text-slate-900">
//           Service Not Found
//         </h2>

//         <p className="mt-3 text-slate-600">
//           {error || "This service is not available."}
//         </p>

//         <Link
//           to="/services"
//           className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
//         >
//           Back to Services
//         </Link>
//       </div>
//     );
//   }

//   const provider = service.provider || {};

//   const providerId =
//     typeof provider === "string"
//       ? provider
//       : provider._id || provider.id || "";

//   const providerName =
//     typeof provider === "object"
//       ? provider.name || "Service Provider"
//       : "Service Provider";

//   const providerPhone =
//     typeof provider === "object" ? provider.phone || "" : "";

//   const providerDescription =
//     typeof provider === "object" ? provider.description || "" : "";

//   const images = (service.images || [])
//     .map((image) => getImageUrl(image.imageUrl || image.url))
//     .filter(Boolean);

//   const mainImageIndex = (service.images || []).findIndex(
//     (image) => image.isMain
//   );

//   const displayImage =
//     images[selectedImage] ||
//     images[mainImageIndex >= 0 ? mainImageIndex : 0] ||
//     "";

//   const distribution = ratingSummary.ratingDistribution || {};

//   return (
//     <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-[1400px]">

//         <Link
//           to="/services"
//           className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
//         >
//           ← Back to Services
//         </Link>

//         {/* Service information */}
//         <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">

//           {/* Left column */}
//           <div className="space-y-6">

//             {/* Service image */}
//             <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//               <div className="flex h-[320px] items-center justify-center bg-slate-100 sm:h-[420px]">
//                 {displayImage ? (
//                   <img
//                     src={displayImage}
//                     alt={service.serviceName}
//                     className="h-full w-full object-cover"
//                   />
//                 ) : (
//                   <div className="text-center text-slate-400">
//                     <span className="text-5xl">⌂</span>
//                     <p className="mt-2">No service image available</p>
//                   </div>
//                 )}
//               </div>

//               {images.length > 1 && (
//                 <div className="flex gap-3 overflow-x-auto p-4">
//                   {images.map((image, index) => (
//                     <button
//                       key={index}
//                       type="button"
//                       onClick={() => setSelectedImage(index)}
//                       className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
//                         selectedImage === index
//                           ? "border-blue-600"
//                           : "border-transparent"
//                       }`}
//                     >
//                       <img
//                         src={image}
//                         alt={`Service image ${index + 1}`}
//                         className="h-full w-full object-cover"
//                       />
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>

//             {/* Rating summary */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Customer Reviews
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Feedback from customers who used this service.
//               </p>

//               <div className="mt-5 flex flex-wrap items-center gap-4">
//                 <span className="text-4xl font-bold text-slate-900">
//                   {Number(ratingSummary.averageRating || 0).toFixed(1)}
//                 </span>

//                 <div>
//                   <StarRating rating={ratingSummary.averageRating} />

//                   <p className="mt-1 text-sm text-slate-500">
//                     {ratingSummary.totalReviews || 0} reviews
//                   </p>
//                 </div>
//               </div>

//               <div className="mt-6 space-y-3">
//                 {[5, 4, 3, 2, 1].map((star) => {
//                   const count = Number(
//                     distribution[star] ??
//                     distribution[String(star)] ??
//                     0
//                   );

//                   const total = Number(ratingSummary.totalReviews || 0);

//                   const percentage =
//                     total > 0 ? (count / total) * 100 : 0;

//                   return (
//                     <div
//                       key={star}
//                       className="flex items-center gap-3 text-sm"
//                     >
//                       <span className="w-8 text-slate-600">
//                         {star} ★
//                       </span>

//                       <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
//                         <div
//                           className="h-full rounded-full bg-amber-400"
//                           style={{ width: `${percentage}%` }}
//                         />
//                       </div>

//                       <span className="w-8 text-right text-slate-500">
//                         {count}
//                       </span>
//                     </div>
//                   );
//                 })}
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowReviews((previous) => !previous)}
//                 className="mt-6 w-full rounded-xl border border-blue-600 px-5 py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
//               >
//                 {showReviews ? "Hide Reviews" : "View Reviews"}
//               </button>
//             </div>
//           </div>

//           {/* Right column */}
//           <div className="space-y-6">

//             {/* Service details */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
//               <div className="mb-4 flex flex-wrap items-center gap-3">
//                 <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
//                   {service.category?.name || service.categoryName || "Service"}
//                 </span>

//                 {service.availabilityStatus && (
//                   <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
//                     {service.availabilityStatus}
//                   </span>
//                 )}
//               </div>

//               <h1 className="text-3xl font-bold text-slate-900">
//                 {service.serviceName}
//               </h1>

//               <p className="mt-5 leading-7 text-slate-600">
//                 {service.description}
//               </p>

//               <div className="mt-7 border-t border-slate-100 pt-6">
//                 <p className="text-sm font-medium text-slate-500">
//                   Service Price
//                 </p>

//                 <p className="mt-2 text-3xl font-bold text-blue-700">
//                   {formatPrice(service)}
//                 </p>
//               </div>

//               <div className="mt-7 border-t border-slate-100 pt-6">
//                 <h3 className="font-bold text-slate-900">
//                   Service Areas
//                 </h3>

//                 <div className="mt-3 flex flex-wrap gap-2">
//                   {service.coverageType === "All Puducherry" ? (
//                     <span className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700">
//                       All Puducherry
//                     </span>
//                   ) : (
//                     (service.areas || []).map((area, index) => (
//                       <span
//                         key={area._id || area.id || index}
//                         className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700"
//                       >
//                         {area.name || area}
//                       </span>
//                     ))
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Provider details */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
//               <h2 className="text-xl font-bold text-slate-900">
//                 Service Provider
//               </h2>

//               <h3 className="mt-4 text-lg font-semibold text-slate-800">
//                 {providerName}
//               </h3>

//               {providerDescription && (
//                 <p className="mt-2 leading-6 text-slate-600">
//                   {providerDescription}
//                 </p>
//               )}

//               {providerId && (
//                 <Link
//                   to={`/provider/${providerId}`}
//                   className="mt-4 inline-flex font-semibold text-blue-600 hover:text-blue-800"
//                 >
//                   View Provider Profile →
//                 </Link>
//               )}

//               <div className="mt-6 border-t border-slate-100 pt-5">
//                 <h3 className="font-bold text-slate-900">
//                   Contact Provider
//                 </h3>

//                 {providerPhone ? (
//                   <>
//                     <p className="mt-3 text-lg font-semibold text-slate-700">
//                       {providerPhone}
//                     </p>

//                     <a
//                       href={`tel:${providerPhone}`}
//                       className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
//                     >
//                       Call Provider
//                     </a>
//                   </>
//                 ) : (
//                   <p className="mt-3 text-sm text-slate-500">
//                     Phone number is not available.
//                   </p>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Expanded reviews list */}
//         {showReviews && (
//           <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
//             <h2 className="text-2xl font-bold text-slate-900">
//               Customer Reviews
//             </h2>

//             <p className="mt-2 text-sm text-slate-500">
//               Read feedback from customers about this service.
//             </p>

//             {reviews.length > 0 ? (
//               <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
//                 {reviews.map((review) => (
//                   <article
//                     key={review._id}
//                     className="rounded-xl border border-slate-200 p-5"
//                   >
//                     <div className="flex flex-wrap items-center justify-between gap-3">
//                       <h3 className="font-semibold text-slate-900">
//                         {review.customerName || "Anonymous"}
//                       </h3>

//                       <StarRating rating={review.rating} />
//                     </div>

//                     <p className="mt-3 leading-6 text-slate-600">
//                       {review.comment}
//                     </p>

//                     {review.createdAt && (
//                       <p className="mt-4 text-xs text-slate-400">
//                         {new Date(review.createdAt).toLocaleDateString()}
//                       </p>
//                     )}
//                   </article>
//                 ))}
//               </div>
//             ) : (
//               <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
//                 <p className="font-medium text-slate-600">
//                   No reviews yet.
//                 </p>

//                 <p className="mt-1 text-sm text-slate-500">
//                   Be the first customer to review this service.
//                 </p>
//               </div>
//             )}
//           </section>
//         )}

//         {/* Separate Write a Review section */}
//         <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
//           <div className="flex flex-wrap items-center justify-between gap-4">
//             <div>
//               <h2 className="text-xl font-bold text-slate-900">
//                 Share Your Experience
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Help other customers by writing a review.
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={() => {
//                 setShowReviewForm((previous) => !previous);
//                 setReviewError("");
//                 setReviewMessage("");
//               }}
//               className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
//             >
//               {showReviewForm ? "Cancel Review" : "Write a Review"}
//             </button>
//           </div>

//           {showReviewForm && (
//             <form
//               onSubmit={handleSubmitReview}
//               className="mt-7 space-y-5 border-t border-slate-100 pt-6"
//             >
//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Your Name (Optional)
//                 </label>

//                 <input
//                   type="text"
//                   value={customerName}
//                   onChange={(event) => setCustomerName(event.target.value)}
//                   maxLength={80}
//                   placeholder="Enter your name"
//                   className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Your Rating
//                 </label>

//                 <div className="flex gap-2">
//                   {[1, 2, 3, 4, 5].map((star) => (
//                     <button
//                       key={star}
//                       type="button"
//                       onClick={() => setReviewRating(star)}
//                       className={`text-3xl transition ${
//                         star <= reviewRating
//                           ? "text-amber-400"
//                           : "text-slate-300"
//                       }`}
//                       aria-label={`Rate ${star} out of 5`}
//                     >
//                       ★
//                     </button>
//                   ))}
//                 </div>

//                 <p className="mt-1 text-sm text-slate-500">
//                   {reviewRating} out of 5 stars
//                 </p>
//               </div>

//               <div>
//                 <label className="mb-2 block text-sm font-semibold text-slate-700">
//                   Your Review
//                 </label>

//                 <textarea
//                   value={reviewComment}
//                   onChange={(event) => setReviewComment(event.target.value)}
//                   rows={5}
//                   maxLength={1000}
//                   required
//                   placeholder="Write about your experience with this service..."
//                   className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
//                 />

//                 <p className="mt-1 text-right text-xs text-slate-400">
//                   {reviewComment.length}/1000
//                 </p>
//               </div>

//               {/* Honeypot field */}
//               <div className="hidden" aria-hidden="true">
//                 <label htmlFor="review-website">Website</label>

//                 <input
//                   id="review-website"
//                   type="text"
//                   tabIndex={-1}
//                   autoComplete="off"
//                   value={website}
//                   onChange={(event) => setWebsite(event.target.value)}
//                 />
//               </div>

//               {reviewError && (
//                 <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
//                   {reviewError}
//                 </p>
//               )}

//               {reviewMessage && (
//                 <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
//                   {reviewMessage}
//                 </p>
//               )}

//               <button
//                 type="submit"
//                 disabled={submittingReview}
//                 className="w-full rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
//               >
//                 {submittingReview ? "Submitting..." : "Submit Review"}
//               </button>
//             </form>
//           )}
//         </section>
//       </div>
//     </main>
//   );
// }

// export default ServiceDetails;















import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// Category-specific default images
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

// Get category name
const getCategoryName = (service) => {
  const category = service?.category;

  if (typeof category === "object" && category !== null) {
    return (
      category.name ||
      category.categoryName ||
      service.categoryName ||
      ""
    ).trim().toLowerCase();
  }

  return (
    category ||
    service?.categoryName ||
    ""
  ).toString().trim().toLowerCase();
};

// Get default image based on category
const getCategoryImage = (service) => {
  const categoryName = getCategoryName(service);

  return (
    CATEGORY_IMAGES[categoryName] ||
    DEFAULT_SERVICE_IMAGE
  );
};

const getImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://")
  ) {
    return imageUrl;
  }

  return `${API_BASE_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};

const formatPrice = (service) => {
  if (service.price === undefined || service.price === null) {
    return "Price not specified";
  }

  const price = `₹${Number(service.price).toLocaleString("en-IN")}`;

  if (service.priceType === "Negotiable") return `${price} - Negotiable`;
  if (service.priceType === "Starting From") return `Starting from ${price}`;
  if (service.priceType === "Per Hour") return `${price} / hour`;
  if (service.priceType === "Per Day") return `${price} / day`;

  return price;
};

const StarRating = ({ rating = 0, size = "text-lg" }) => (
  <span className={`${size} text-amber-400`}>
    {Array.from({ length: 5 }, (_, index) => (
      <span key={index}>
        {index < Math.round(Number(rating)) ? "★" : "☆"}
      </span>
    ))}
  </span>
);

function ServiceDetails() {
  const { id } = useParams();

  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);

  const [ratingSummary, setRatingSummary] = useState({
    totalReviews: 0,
    averageRating: 0,
    ratingDistribution: {},
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState(0);

  const [showReviews, setShowReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [website, setWebsite] = useState("");

  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Fetch reviews and rating summary
  const fetchReviews = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/reviews/Service/${id}?sort=newest&page=1&limit=50`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      setReviews(data.reviews || []);

      setRatingSummary(
        data.summary || {
          totalReviews: 0,
          averageRating: 0,
          ratingDistribution: {},
        }
      );
    } catch (err) {
      console.error("Review loading error:", err);
    }
  }, [id]);

  // Fetch service details
  const fetchService = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/services/${id}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load service details.");
      }

      setService(data.service);
      setSelectedImage(0);
      setReviews(data.reviews || []);

      setRatingSummary(
        data.ratingSummary || {
          totalReviews: 0,
          averageRating: 0,
          ratingDistribution: {},
        }
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchService();
  }, [fetchService]);

  // Submit customer review
  const handleSubmitReview = async (event) => {
    event.preventDefault();

    setReviewError("");
    setReviewMessage("");

    if (!reviewComment.trim()) {
      setReviewError("Please enter your review.");
      return;
    }

    if (reviewComment.trim().length > 1000) {
      setReviewError("Your review cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmittingReview(true);

      const response = await fetch(`${API_BASE_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetType: "Service",
          targetId: id,
          customerName: customerName.trim(),
          rating: reviewRating,
          comment: reviewComment.trim(),
          website,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit your review.");
      }

      setReviewMessage("Your review was submitted successfully.");

      setCustomerName("");
      setReviewRating(5);
      setReviewComment("");
      setWebsite("");

      await fetchReviews();

    } catch (err) {
      setReviewError(err.message || "Unable to submit your review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Service Not Found
        </h2>

        <p className="mt-3 text-slate-600">
          {error || "This service is not available."}
        </p>

        <Link
          to="/services"
          className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  const provider = service.provider || {};

  const providerId =
    typeof provider === "string"
      ? provider
      : provider._id || provider.id || "";

  const providerName =
    typeof provider === "object"
      ? provider.name || "Service Provider"
      : "Service Provider";

  const providerPhone =
    typeof provider === "object" ? provider.phone || "" : "";

  const providerDescription =
    typeof provider === "object" ? provider.description || "" : "";

  // Uploaded provider images only
  const images = (service.images || [])
    .map((image) => getImageUrl(image.imageUrl || image.url))
    .filter(Boolean);

  const mainImageIndex = (service.images || []).findIndex(
    (image) => image.isMain
  );

  const displayImage =
    images.length > 0
      ? images[selectedImage] ||
        images[mainImageIndex >= 0 ? mainImageIndex : 0]
      : getCategoryImage(service);

  const fallbackImage = getCategoryImage(service);

  const distribution = ratingSummary.ratingDistribution || {};

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">

        <Link
          to="/services"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          ← Back to Services
        </Link>

        {/* Service information */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">

          {/* Left column */}
          <div className="space-y-6">

            {/* Service image */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex h-[320px] items-center justify-center bg-slate-100 sm:h-[420px]">
                <img
                  src={displayImage}
                  alt={service.serviceName}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallbackImage;
                  }}
                />
              </div>

              {/* Show thumbnails only when provider uploaded images */}
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto p-4">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                        selectedImage === index
                          ? "border-blue-600"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`Service image ${index + 1}`}
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = fallbackImage;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Rating summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Customer Reviews
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Feedback from customers who used this service.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <span className="text-4xl font-bold text-slate-900">
                  {Number(ratingSummary.averageRating || 0).toFixed(1)}
                </span>

                <div>
                  <StarRating rating={ratingSummary.averageRating} />

                  <p className="mt-1 text-sm text-slate-500">
                    {ratingSummary.totalReviews || 0} reviews
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = Number(
                    distribution[star] ??
                    distribution[String(star)] ??
                    0
                  );

                  const total = Number(ratingSummary.totalReviews || 0);

                  const percentage =
                    total > 0 ? (count / total) * 100 : 0;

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
                          className="h-full rounded-full bg-amber-400"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <span className="w-8 text-right text-slate-500">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowReviews((previous) => !previous)}
                className="mt-6 w-full rounded-xl border border-blue-600 px-5 py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                {showReviews ? "Hide Reviews" : "View Reviews"}
              </button>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">

            {/* Service details */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  {service.category?.name || service.categoryName || "Service"}
                </span>

                {service.availabilityStatus && (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-700">
                    {service.availabilityStatus}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-bold text-slate-900">
                {service.serviceName}
              </h1>

              <p className="mt-5 leading-7 text-slate-600">
                {service.description}
              </p>

              <div className="mt-7 border-t border-slate-100 pt-6">
                <p className="text-sm font-medium text-slate-500">
                  Service Price
                </p>

                <p className="mt-2 text-3xl font-bold text-blue-700">
                  {formatPrice(service)}
                </p>
              </div>

              <div className="mt-7 border-t border-slate-100 pt-6">
                <h3 className="font-bold text-slate-900">
                  Service Areas
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {service.coverageType === "All Puducherry" ? (
                    <span className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700">
                      All Puducherry
                    </span>
                  ) : (
                    (service.areas || []).map((area, index) => (
                      <span
                        key={area._id || area.id || index}
                        className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700"
                      >
                        {area.name || area}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Provider details */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Service Provider
              </h2>

              <h3 className="mt-4 text-lg font-semibold text-slate-800">
                {providerName}
              </h3>

              {providerDescription && (
                <p className="mt-2 leading-6 text-slate-600">
                  {providerDescription}
                </p>
              )}

              {providerId && (
                <Link
                  to={`/provider/${providerId}`}
                  className="mt-4 inline-flex font-semibold text-blue-600 hover:text-blue-800"
                >
                  View Provider Profile →
                </Link>
              )}

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="font-bold text-slate-900">
                  Contact Provider
                </h3>

                {providerPhone ? (
                  <>
                    <p className="mt-3 text-lg font-semibold text-slate-700">
                      {providerPhone}
                    </p>

                    <a
                      href={`tel:${providerPhone}`}
                      className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                    >
                      Call Provider
                    </a>
                  </>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Phone number is not available.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Expanded reviews list */}
        {showReviews && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Customer Reviews
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Read feedback from customers about this service.
            </p>

            {reviews.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="rounded-xl border border-slate-200 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold text-slate-900">
                        {review.customerName || "Anonymous"}
                      </h3>

                      <StarRating rating={review.rating} />
                    </div>

                    <p className="mt-3 leading-6 text-slate-600">
                      {review.comment}
                    </p>

                    {review.createdAt && (
                      <p className="mt-4 text-xs text-slate-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl bg-slate-50 p-8 text-center">
                <p className="font-medium text-slate-600">
                  No reviews yet.
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Be the first customer to review this service.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Separate Write a Review section */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Share Your Experience
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Help other customers by writing a review.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowReviewForm((previous) => !previous);
                setReviewError("");
                setReviewMessage("");
              }}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              {showReviewForm ? "Cancel Review" : "Write a Review"}
            </button>
          </div>

          {showReviewForm && (
            <form
              onSubmit={handleSubmitReview}
              className="mt-7 space-y-5 border-t border-slate-100 pt-6"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Your Name (Optional)
                </label>

                <input
                  type="text"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  maxLength={80}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Your Rating
                </label>

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`text-3xl transition ${
                        star <= reviewRating
                          ? "text-amber-400"
                          : "text-slate-300"
                      }`}
                      aria-label={`Rate ${star} out of 5`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  {reviewRating} out of 5 stars
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Your Review
                </label>

                <textarea
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  rows={5}
                  maxLength={1000}
                  required
                  placeholder="Write about your experience with this service..."
                  className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {reviewComment.length}/1000
                </p>
              </div>

              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="review-website">Website</label>

                <input
                  id="review-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              {reviewError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {reviewError}
                </p>
              )}

              {reviewMessage && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {reviewMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}

export default ServiceDetails;
