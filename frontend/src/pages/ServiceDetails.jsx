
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

// Format service price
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

// Star rating component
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

  // Use category-specific default image
  const displayImage = getCategoryImage(service);

  const fallbackImage = DEFAULT_SERVICE_IMAGE;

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

            {/* Category default service image */}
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
                    (service.serviceAreas || []).map((area, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-blue-50 px-3 py-2 text-sm text-blue-700"
                      >
                        {typeof area === "object" ? area.name : area}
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

        {/* Write a Review section */}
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
