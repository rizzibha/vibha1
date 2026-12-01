// ============================================================
//  UNIVERSAL BUSINESS CONFIGURATION
//  Edit this file to configure the review generator for any business
// ============================================================

export const BUSINESS_CONFIG = {
  // --- Business Identity ---
  businessName: "Vibha Smart Stone",
  businessCategory: "Stone & Tiles", // Restaurant, Cafe, Hotel, Salon, etc.
  businessLogo: "/logos/Untitled%20design%20(5).png", // Path to logo (relative to index.html)

  // --- Google Review Integration ---
  // Get your Google Review URL from: https://developers.google.com/places/web-service/place-id
  // Format: https://www.google.com/maps/place/BUSINESS_NAME/@LAT,LNG,ZOOM/data=...
  // Or use the short URL format: https://g.page/BUSINESS_NAME/review
  googleReviewUrl: "https://www.google.com/maps/place/Vibha+Smart+Stone/@26.8767204,75.7298131,20z/data=!4m8!3m7!1s0x396db5a9197a5b63:0x9d7854fa33c18e5b!8m2!3d26.8763469!4d75.729986!9m1!1b1!16s%2Fg%2F11vbhhrssf?entry=ttu&g_ep=EgoyMDI2MTExNS4wIKXMDSoASAFQAw%3D%3D",

  // --- Theme Colours ---
  primaryColor: "#BF281A",      // Main brand colour (thread red — used for stars, buttons, accents)
  secondaryColor: "#14120f",    // Secondary colour (text, borders)
  backgroundColor: "#f5f2eb",   // Page background (paper tone)
  cardBackground: "#ffffff",    // Card backgrounds
  textPrimary: "#14120f",       // Primary text
  textSecondary: "#686256",     // Secondary text
  textMuted: "#9a9487",         // Muted text

  // --- Experience Tags (Positive/Neutral) ---
  // These appear as selectable chips for customers to highlight what they experienced
  experienceTags: [
    "Product Quality",
    "Design Variety",
    "Pricing",
    "Showroom Experience",
    "Staff Knowledge",
    "Service Speed",
    "Delivery & Installation",
    "After-Sales Support",
    "Customization Options",
    "Value for Money"
  ],

  // --- Improvement Tags (for negative reviews) ---
  // These appear when customer selects 1-2 stars, allowing them to specify what needs improvement
  improvementTags: [
    "Product Quality",
    "Design Variety",
    "Pricing",
    "Showroom Experience",
    "Staff Knowledge",
    "Service Speed",
    "Delivery & Installation",
    "After-Sales Support",
    "Customization Options",
    "Waiting Time",
    "Order Accuracy",
    "Communication"
  ],

  // --- Rating Labels ---
  // Text shown under stars when selected
  ratingLabels: {
    1: "Very Disappointing",
    2: "Below Expectations",
    3: "Average",
    4: "Very Good",
    5: "Excellent"
  },

  // --- Review Generation Settings ---
  // Approximate target word count for generated reviews
  targetWordCount: { min: 25, max: 60 },

  // --- Feature Flags ---
  enableRegenerate: true,
  enableEditReview: true,
  enableToastNotifications: true,
  autoCopyToClipboard: true,
  openGoogleInNewTab: true
};

// --- Validation ---
export function validateConfig() {
  const errors = [];
  const warnings = [];

  if (!BUSINESS_CONFIG.businessName || BUSINESS_CONFIG.businessName.trim() === "") {
    errors.push("businessName is required");
  }

  if (!BUSINESS_CONFIG.googleReviewUrl || BUSINESS_CONFIG.googleReviewUrl.trim() === "") {
    warnings.push("googleReviewUrl is not configured - 'Leave a Review on Google' button will be disabled");
  } else if (!BUSINESS_CONFIG.googleReviewUrl.startsWith("http")) {
    errors.push("googleReviewUrl must be a valid URL starting with http:// or https://");
  }

  if (!BUSINESS_CONFIG.experienceTags || BUSINESS_CONFIG.experienceTags.length === 0) {
    warnings.push("No experienceTags configured - using defaults");
  }

  if (!BUSINESS_CONFIG.improvementTags || BUSINESS_CONFIG.improvementTags.length === 0) {
    warnings.push("No improvementTags configured - using defaults");
  }

  return { errors, warnings, isValid: errors.length === 0 };
}

// Export a frozen config for runtime safety
export const CONFIG = Object.freeze({ ...BUSINESS_CONFIG });