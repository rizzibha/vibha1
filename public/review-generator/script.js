// ============================================================
//  SMART GOOGLE REVIEW GENERATOR - MAIN APPLICATION
//  Initializes UI, handles interactions, orchestrates review flow
// ============================================================

import { CONFIG, validateConfig } from "./config.js";
import { ReviewEngine } from "./review-engine.js";

// --- DOM Element References ---
const elements = {
  // Header
  businessLogo: document.getElementById("businessLogo"),
  businessName: document.getElementById("businessName"),
  businessCategory: document.getElementById("businessCategory"),
  footerBusinessName: document.getElementById("footerBusinessName"),

  // Rating
  starsContainer: document.getElementById("starsContainer"),
  ratingLabel: document.getElementById("ratingLabel"),
  ratingInput: document.getElementById("ratingInput"),

  // Tags
  tagsSection: document.querySelector(".tags-section"),
  experienceTagsContainer: document.getElementById("experienceTagsContainer"),
  improvementTagsContainer: document.getElementById("improvementTagsContainer"),
  experienceTagCategory: document.getElementById("experienceTagCategory"),
  improvementTagCategory: document.getElementById("improvementTagCategory"),
  tagsSubtitle: document.getElementById("tagsSubtitle"),
  tagsHint: document.getElementById("tagsHint"),

  // Generate
  generateBtn: document.getElementById("generateBtn"),
  generateHint: document.getElementById("generateHint"),

  // Review
  reviewSection: document.getElementById("reviewSection"),
  reviewText: document.getElementById("reviewText"),
  reviewCharCount: document.getElementById("reviewCharCount"),
  regenerateBtn: document.getElementById("regenerateBtn"),

  // Google Action
  googleBtn: document.getElementById("googleBtn"),
  googleBtnHint: document.getElementById("googleBtnHint"),

  // Toast
  toastContainer: document.getElementById("toastContainer")
};

// --- State ---
const state = {
  selectedRating: 0,
  selectedExperienceTags: new Set(),
  selectedImprovementTags: new Set(),
  currentReview: "",
  reviewEngine: null,
  configValid: false,
  googleUrlConfigured: false
};

// --- Star SVG Template ---
const STAR_SVG = `
  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
`;

// --- Initialize Application ---
async function init() {
  // Validate config
  const validation = validateConfig();
  state.configValid = validation.isValid;

  if (validation.errors.length > 0) {
    console.error("Config errors:", validation.errors);
    showToast("Configuration error. Please check config.js", "error");
  }

  if (validation.warnings.length > 0) {
    validation.warnings.forEach(w => console.warn("Config warning:", w));
  }

  // Check Google URL
  state.googleUrlConfigured = !!(CONFIG.googleReviewUrl && CONFIG.googleReviewUrl.startsWith("http"));

  // Apply theme colors from config
  applyThemeColors();

  // Initialize review engine
  state.reviewEngine = new ReviewEngine(CONFIG);

  // Populate header
  populateHeader();

  // Render stars
  renderStars();

  // Render tags
  renderTags();

  // Setup event listeners
  setupEventListeners();

  // Update UI based on config
  updateGoogleButtonState();

  // Announce ready
  console.log("Smart Google Review Generator initialized for:", CONFIG.businessName);
}

// --- Apply Theme Colors from Config ---
function applyThemeColors() {
  const root = document.documentElement;
  root.style.setProperty("--color-primary", CONFIG.primaryColor);
  root.style.setProperty("--color-primary-hover", adjustColor(CONFIG.primaryColor, -15));
  root.style.setProperty("--color-primary-light", `${CONFIG.primaryColor}1A`); // 10% opacity
  root.style.setProperty("--color-secondary", CONFIG.secondaryColor);
  root.style.setProperty("--color-background", CONFIG.backgroundColor);
  root.style.setProperty("--color-card", CONFIG.cardBackground);
  root.style.setProperty("--color-text-primary", CONFIG.textPrimary);
  root.style.setProperty("--color-text-secondary", CONFIG.textSecondary);
  root.style.setProperty("--color-text-muted", CONFIG.textMuted);
  root.style.setProperty("--color-border", "#e5e7eb"); // Keep neutral border
  root.style.setProperty("--star-filled", CONFIG.primaryColor);
  root.style.setProperty("--star-hover", adjustColor(CONFIG.primaryColor, -15));
}

// Helper to adjust color brightness
function adjustColor(hex, amount) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

// --- Populate Header ---
function populateHeader() {
  elements.businessLogo.src = CONFIG.businessLogo;
  elements.businessLogo.alt = `${CONFIG.businessName} logo`;
  elements.businessName.textContent = CONFIG.businessName;
  elements.businessCategory.textContent = CONFIG.businessCategory;
  elements.footerBusinessName.textContent = CONFIG.businessName;
  document.title = `Leave a Review | ${CONFIG.businessName}`;
}

// --- Render Stars ---
function renderStars() {
  elements.starsContainer.innerHTML = "";

  for (let i = 5; i >= 1; i--) {
    const starBtn = document.createElement("button");
    starBtn.type = "button";
    starBtn.className = "star-btn";
    starBtn.dataset.value = i;
    starBtn.dataset.filled = "false";
    starBtn.dataset.hover = "false";
    starBtn.setAttribute("aria-label", `${i} star${i !== 1 ? "s" : ""}`);
    starBtn.setAttribute("role", "radio");
    starBtn.setAttribute("aria-checked", "false");
    starBtn.innerHTML = STAR_SVG;

    // Click handler
    starBtn.addEventListener("click", () => selectRating(i));

    // Hover handlers for preview
    starBtn.addEventListener("mouseenter", () => updateStarHover(i));
    starBtn.addEventListener("mouseleave", () => clearStarHover());

    // Keyboard support
    starBtn.addEventListener("keydown", (e) => handleStarKeydown(e, i));

    elements.starsContainer.appendChild(starBtn);
  }

  // Clear hover on container leave
  elements.starsContainer.addEventListener("mouseleave", clearStarHover);
}

// --- Star Interactions ---
function selectRating(rating) {
  state.selectedRating = rating;

  // Update star visuals
  const stars = elements.starsContainer.querySelectorAll(".star-btn");
  stars.forEach((star, index) => {
    const value = parseInt(star.dataset.value, 10);
    const filled = value <= rating;
    star.dataset.filled = filled;
    star.setAttribute("aria-checked", filled);
    star.classList.toggle("filled", filled);
  });

  // Update label
  const label = CONFIG.ratingLabels[rating] || "Select a rating";
  elements.ratingLabel.textContent = label;
  elements.ratingLabel.classList.add("has-rating");
  elements.ratingInput.value = rating;

  // Show tags section
  elements.tagsSection.hidden = false;

  // Update tag visibility based on rating (but preserve selections)
  updateTagVisibility();
  updateTagsHint();

  // Update generate button
  elements.generateBtn.disabled = false;
  elements.generateHint.textContent = "Select tags (optional), then generate";
  elements.generateHint.style.color = "";

  // Scroll tags into view on mobile
  elements.tagsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateStarHover(hoverRating) {
  const stars = elements.starsContainer.querySelectorAll(".star-btn");
  stars.forEach(star => {
    const value = parseInt(star.dataset.value, 10);
    if (value <= hoverRating && value > state.selectedRating) {
      star.dataset.hover = "true";
    }
  });
}

function clearStarHover() {
  const stars = elements.starsContainer.querySelectorAll(".star-btn");
  stars.forEach(star => {
    star.dataset.hover = "false";
  });
}

function handleStarKeydown(event, rating) {
  const stars = Array.from(elements.starsContainer.querySelectorAll(".star-btn"));
  const currentIndex = stars.findIndex(s => parseInt(s.dataset.value, 10) === rating);

  let newIndex = currentIndex;

  switch (event.key) {
    case "ArrowRight":
    case "ArrowDown":
      event.preventDefault();
      newIndex = Math.min(currentIndex + 1, stars.length - 1);
      break;
    case "ArrowLeft":
    case "ArrowUp":
      event.preventDefault();
      newIndex = Math.max(currentIndex - 1, 0);
      break;
    case "Home":
      event.preventDefault();
      newIndex = stars.length - 1; // 5 stars (rightmost in DOM due to rtl)
      break;
    case "End":
      event.preventDefault();
      newIndex = 0; // 1 star (leftmost in DOM)
      break;
    case "Enter":
    case " ":
      event.preventDefault();
      selectRating(rating);
      return;
    default:
      return;
  }

  const newRating = parseInt(stars[newIndex].dataset.value, 10);
  stars[newIndex].focus();
  selectRating(newRating);
}

// --- Render Tags ---
function renderTags() {
  // Experience tags (always render, visibility controlled by updateTagVisibility)
  elements.experienceTagsContainer.innerHTML = "";
  CONFIG.experienceTags.forEach(tag => {
    const chip = createTagChip(tag, "experience", state.selectedExperienceTags.has(tag));
    elements.experienceTagsContainer.appendChild(chip);
  });

  // Improvement tags (always render, visibility controlled by updateTagVisibility)
  elements.improvementTagsContainer.innerHTML = "";
  CONFIG.improvementTags.forEach(tag => {
    const chip = createTagChip(tag, "improvement", state.selectedImprovementTags.has(tag));
    elements.improvementTagsContainer.appendChild(chip);
  });

  // Show/hide appropriate tag containers based on rating
  updateTagVisibility();

  // Update hint
  updateTagsHint();
}

function createTagChip(tag, type, selected) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = `tag-chip ${type === "improvement" ? "improvement-tag" : ""}`;
  chip.dataset.tag = tag;
  chip.dataset.type = type;
  chip.dataset.selected = selected;
  chip.setAttribute("role", "checkbox");
  chip.setAttribute("aria-checked", selected);
  chip.setAttribute("aria-label", `${tag}${selected ? ", selected" : ""}`);

  chip.innerHTML = `
    <span>${tag}</span>
    <span class="checkmark" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    </span>
  `;

  chip.addEventListener("click", () => toggleTag(tag, type));

  return chip;
}

function toggleTag(tag, type) {
  const isExperience = type === "experience";
  const selectedSet = isExperience ? state.selectedExperienceTags : state.selectedImprovementTags;
  const container = isExperience ? elements.experienceTagsContainer : elements.improvementTagsContainer;

  if (selectedSet.has(tag)) {
    selectedSet.delete(tag);
  } else {
    selectedSet.add(tag);
  }

  // Update chip visual
  const chip = container.querySelector(`[data-tag="${CSS.escape(tag)}"]`);
  if (chip) {
    chip.dataset.selected = selectedSet.has(tag);
    chip.setAttribute("aria-checked", selectedSet.has(tag));
  }

  updateTagsHint();
}

function updateTagVisibility() {
  const isLowRating = state.selectedRating <= 2;

  // Show/hide entire categories
  if (elements.experienceTagCategory) {
    elements.experienceTagCategory.hidden = isLowRating;
  }
  if (elements.improvementTagCategory) {
    elements.improvementTagCategory.hidden = !isLowRating;
  }

  // Update subtitle based on rating
  if (elements.tagsSubtitle) {
    elements.tagsSubtitle.textContent = isLowRating
      ? "Select what could be better (optional)"
      : "Select what you liked (optional)";
  }
}

function updateTagsHint() {
  const experienceCount = state.selectedExperienceTags.size;
  const improvementCount = state.selectedImprovementTags.size;
  const totalSelected = experienceCount + improvementCount;

  if (totalSelected === 0) {
    const isLowRating = state.selectedRating <= 2;
    elements.tagsHint.textContent = isLowRating
      ? "Select what could be better, or skip to generate"
      : "Select what you liked, or skip to generate";
    elements.tagsHint.classList.remove("has-selection");
  } else {
    let parts = [];
    if (experienceCount > 0) {
      parts.push(`${experienceCount} liked`);
    }
    if (improvementCount > 0) {
      parts.push(`${improvementCount} to improve`);
    }
    elements.tagsHint.textContent = parts.join(" · ");
    elements.tagsHint.classList.add("has-selection");
  }
}

// --- Generate Review ---
async function generateReview() {
  if (state.selectedRating === 0) return;

  // Show loading state
  elements.generateBtn.classList.add("loading");
  elements.generateBtn.disabled = true;
  elements.generateBtn.querySelector(".btn-text").textContent = "Generating...";

  // Small delay for UX
  await new Promise(resolve => setTimeout(resolve, 400));

  // Generate review - pass both tag sets, engine will use appropriate ones based on rating
  const experienceTags = Array.from(state.selectedExperienceTags);
  const improvementTags = Array.from(state.selectedImprovementTags);

  state.currentReview = state.reviewEngine.generate(
    state.selectedRating,
    experienceTags,
    improvementTags
  );

  // Show review section
  elements.reviewSection.hidden = false;
  elements.reviewText.value = state.currentReview;
  updateCharCount();

  // Enable Google button
  elements.googleBtn.disabled = !state.googleUrlConfigured;

  // Hide loading
  elements.generateBtn.classList.remove("loading");
  elements.generateBtn.disabled = false;
  elements.generateBtn.querySelector(".btn-text").textContent = "Generate Review";

  // Scroll to review
  elements.reviewSection.scrollIntoView({ behavior: "smooth", block: "start" });

  // Focus textarea
  setTimeout(() => elements.reviewText.focus(), 100);
}

// --- Regenerate Review ---
function regenerateReview() {
  if (state.selectedRating === 0) return;

  const experienceTags = Array.from(state.selectedExperienceTags);
  const improvementTags = Array.from(state.selectedImprovementTags);

  state.currentReview = state.reviewEngine.regenerate(
    state.selectedRating,
    experienceTags,
    improvementTags,
    state.currentReview
  );

  elements.reviewText.value = state.currentReview;
  updateCharCount();

  // Brief visual feedback
  elements.regenerateBtn.classList.add("regenerating");
  setTimeout(() => elements.regenerateBtn.classList.remove("regenerating"), 300);

  showToast("New variation generated", "info");
}

// --- Update Character/Word Count ---
function updateCharCount() {
  const text = elements.reviewText.value.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const chars = text.length;
  elements.reviewCharCount.textContent = `${words} word${words !== 1 ? "s" : ""} · ${chars} char${chars !== 1 ? "s" : ""}`;
}

// --- Google Review Action ---
async function handleGoogleReview() {
  const reviewText = elements.reviewText.value.trim();

  if (!reviewText) {
    showToast("Please generate or write a review first", "warning");
    elements.reviewText.focus();
    return;
  }

  if (!state.googleUrlConfigured) {
    showToast("Google Review URL not configured in config.js", "error");
    return;
  }

  // Copy to clipboard
  try {
    await navigator.clipboard.writeText(reviewText);
    showToast("Review copied! Paste it on Google.", "success");
  } catch (err) {
    // Fallback for older browsers or permission issues
    fallbackCopy(reviewText);
    showToast("Review copied! Paste it on Google.", "success");
  }

  // Open Google review page
  if (CONFIG.openGoogleInNewTab) {
    window.open(CONFIG.googleReviewUrl, "_blank", "noopener,noreferrer");
  } else {
    window.location.href = CONFIG.googleReviewUrl;
  }
}

// Fallback copy for older browsers
function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } catch (e) {
    console.error("Copy failed:", e);
  }
  document.body.removeChild(textarea);
}

// --- Update Google Button State ---
function updateGoogleButtonState() {
  if (!state.googleUrlConfigured) {
    elements.googleBtn.disabled = true;
    elements.googleBtnHint.hidden = false;
  } else {
    elements.googleBtnHint.hidden = true;
  }
}

// --- Toast Notifications ---
function showToast(message, type = "info") {
  if (!CONFIG.enableToastNotifications) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "alert");
  toast.setAttribute("aria-live", "polite");

  const icons = {
    success: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    error: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`,
    warning: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    info: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`
  };

  toast.innerHTML = `
    <div class="toast-icon">${icons[type] || icons.info}</div>
    <p class="toast-message">${escapeHtml(message)}</p>
    <button class="toast-close" aria-label="Dismiss">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
  `;

  const closeBtn = toast.querySelector(".toast-close");
  closeBtn.addEventListener("click", () => dismissToast(toast));

  elements.toastContainer.appendChild(toast);

  // Auto-dismiss after 5 seconds
  setTimeout(() => dismissToast(toast), 5000);
}

function dismissToast(toast) {
  if (toast.classList.contains("removing")) return;
  toast.classList.add("removing");
  toast.addEventListener("animationend", () => toast.remove());
}

// --- HTML Escape Utility ---
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// --- Event Listeners ---
function setupEventListeners() {
  // Generate button
  elements.generateBtn.addEventListener("click", generateReview);

  // Regenerate button
  elements.regenerateBtn.addEventListener("click", regenerateReview);

  // Review textarea
  elements.reviewText.addEventListener("input", updateCharCount);

  // Google button
  elements.googleBtn.addEventListener("click", handleGoogleReview);

  // Keyboard shortcut: Enter in textarea + Ctrl = Generate
  elements.reviewText.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "Enter") {
      e.preventDefault();
      if (elements.reviewSection.hidden) {
        generateReview();
      } else {
        handleGoogleReview();
      }
    }
  });

  // Handle visibility change (pause animations when tab hidden)
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("tab-hidden", document.hidden);
  });
}

// --- Start Application ---
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

// Export for potential testing
export { init, state, elements };