// ============================================================
//  SMART REVIEW GENERATION ENGINE
//  Template-based review generator with natural language variation
//  Modular architecture for future AI API integration
// ============================================================

import { CONFIG } from "./config.js";

/**
 * ReviewEngine - Generates natural, varied reviews based on rating and tags
 *
 * Architecture:
 * - Sentence templates organized by sentiment (positive/neutral/negative)
 * - Slot-filling for experience tags
 * - Randomized sentence selection and ordering
 * - Grammar-aware connectors and transitions
 * - Extensible for AI/LLM integration
 */
export class ReviewEngine {
  constructor(config = CONFIG) {
    this.config = config;
    this.templates = this._initializeTemplates();
    this.connectors = this._initializeConnectors();
  }

  /**
   * Initialize sentence templates for each sentiment category
   * Templates use {{tags}} placeholder for dynamic tag insertion
   */
  _initializeTemplates() {
    return {
      // 5-star: Enthusiastic, glowing reviews
      positive: {
        openings: [
          "I had an {{tags}} experience at {{business}}!",
          "Absolutely loved my visit to {{business}} — the {{tags}} was exceptional.",
          "{{business}} exceeded all my expectations, especially the {{tags}}.",
          "What a fantastic find! {{business}} delivers outstanding {{tags}}.",
          "I can't recommend {{business}} enough — the {{tags}} alone is worth the visit."
        ],
        middles: [
          "The {{tags}} really stands out and shows how much care goes into every slab.",
          "Every detail of the {{tags}} was perfectly executed.",
          "You can see the craftsmanship in the {{tags}} — it's that good.",
          "The {{tags}} is exactly what you hope for but rarely find in stone.",
          "Rarely do you see {{tags}} done this well. Consistently impressive."
        ],
        closings: [
          "Will definitely return for future projects!",
          "Already planning my next order.",
          "This is now my go-to stone supplier.",
          "Don't hesitate — just visit!",
          "10/10, would recommend to any builder or designer."
        ]
      },

      // 4-star: Very good, with specific praise
      veryGood: {
        openings: [
          "Had a really great experience at {{business}} — the {{tags}} was excellent.",
          "{{business}} impressed me with their {{tags}}.",
          "Great visit to {{business}}, particularly enjoyed the {{tags}}.",
          "Very solid experience at {{business}}. The {{tags}} really stands out.",
          "Enjoyed my time at {{business}} — the {{tags}} was a highlight."
        ],
        middles: [
          "The {{tags}} is well above average and clearly a priority for them.",
          "Appreciated the attention to detail in the {{tags}}.",
          "The {{tags}} shows they really care about the customer experience.",
          "Quality {{tags}} like this is hard to come by in the stone industry.",
          "Everything about the {{tags}} was well thought out."
        ],
        closings: [
          "Highly recommended!",
          "Will be returning for my next project.",
          "Definitely worth a visit to their showroom.",
          "Great job, keep up the standards!",
          "One of the better stone suppliers I've worked with."
        ]
      },

      // 3-star: Balanced, average reviews
      neutral: {
        openings: [
          "Had an okay experience at {{business}}. The {{tags}} was decent.",
          "{{business}} is alright — the {{tags}} was satisfactory.",
          "Average visit to {{business}}. Nothing wrong with the {{tags}}.",
          "Decent experience at {{business}}, the {{tags}} was fine.",
          "{{business}} delivers a standard experience. The {{tags}} was acceptable."
        ],
        middles: [
          "The {{tags}} meets expectations but doesn't particularly stand out.",
          "Nothing remarkable about the {{tags}}, but it gets the job done.",
          "The {{tags}} is what you'd expect for the price point.",
          "Service was fine, {{tags}} was standard for the industry.",
          "Everything was adequate — the {{tags}} included."
        ],
        closings: [
          "It's an okay option if you're in the area.",
          "Would visit again if convenient for stone needs.",
          "Not bad, not amazing — just average.",
          "Fair experience overall.",
          "Meets basic expectations for stone selection."
        ]
      },

      // 2-star: Below expectations, constructive criticism
      belowExpectations: {
        openings: [
          "Was disappointed with my visit to {{business}} — the {{tags}} fell short.",
          "{{business}} didn't quite meet expectations, especially the {{tags}}.",
          "Had high hopes for {{business}} but the {{tags}} was underwhelming.",
          "Expected better from {{business}} — the {{tags}} needs improvement.",
          "My experience at {{business}} was below average, particularly the {{tags}}."
        ],
        middles: [
          "The {{tags}} lacked the quality I'd expect from a stone showroom.",
          "There's definite room for improvement in the {{tags}}.",
          "The {{tags}} felt rushed and not well thought out.",
          "For the price, the {{tags}} should be much better.",
          "Hope they work on the {{tags}} because it really lets the experience down."
        ],
        closings: [
          "Hoping they improve because the potential is there.",
          "Might give them another chance if things change.",
          "There are better stone suppliers nearby.",
          "Needs work in several areas.",
          "Would hesitate to recommend for major projects."
        ]
      },

      // 1-star: Very disappointed, detailed criticism
      negative: {
        openings: [
          "Very disappointing experience at {{business}} — the {{tags}} was terrible.",
          "{{business}} was a letdown, especially the {{tags}}.",
          "Regrettably, my visit to {{business}} was poor. The {{tags}} was awful.",
          "Cannot recommend {{business}} — the {{tags}} ruined the experience.",
          "One of the worst {{tags}} I've had. {{business}} needs serious improvement."
        ],
        middles: [
          "The {{tags}} was completely unacceptable and shows a lack of care.",
          "There's no excuse for {{tags}} this bad at this price point.",
          "The {{tags}} made the entire experience frustrating.",
          "Basic standards weren't met with the {{tags}}.",
          "It's clear the {{tags}} isn't a priority here, and it shows."
        ],
        closings: [
          "Won't be returning.",
          "Save your budget and go elsewhere.",
          "Really hope they address these issues.",
          "Avoid unless significant changes are made.",
          "Disappointing on every level for a stone purchase."
        ]
      }
    };
  }

  /**
   * Initialize connector words for smooth sentence transitions
   */
  _initializeConnectors() {
    return {
      positive: [
        "Moreover, ",
        "Additionally, ",
        "What's more, ",
        "On top of that, ",
        "The ",
        "Also, "
      ],
      neutral: [
        "The ",
        "Also, ",
        "Plus, ",
        "",
        ""
      ],
      negative: [
        "Furthermore, ",
        "To make matters worse, ",
        "The ",
        "Additionally, ",
        ""
      ]
    };
  }

  /**
   * Main entry point: Generate a review based on rating and selected tags
   * @param {number} rating - 1-5 star rating
   * @param {string[]} selectedTags - Array of selected experience tags
   * @param {string[]} improvementTags - Array of improvement tags (for 1-2 stars)
   * @returns {string} Generated review text
   */
  generate(rating, selectedTags = [], improvementTags = []) {
    const sentiment = this._getSentimentCategory(rating);
    const templates = this.templates[sentiment];

    // Combine tags: positive tags for 3-5 stars, improvement tags for 1-2 stars
    const allTags = rating <= 2 ? improvementTags : selectedTags;
    const tagText = this._formatTags(allTags);

    // Build review from template sections
    const opening = this._pickRandom(templates.openings).replace("{{business}}", this.config.businessName).replace("{{tags}}", tagText);
    const middle = this._pickRandom(templates.middles).replace("{{business}}", this.config.businessName).replace("{{tags}}", tagText);
    const closing = this._pickRandom(templates.closings);

    // Add connector for middle sentence
    const connector = this._pickRandom(this.connectors[sentiment] || this.connectors.neutral);
    const middleWithConnector = connector + middle.charAt(0).toLowerCase() + middle.slice(1);

    // Combine with proper spacing
    let review = `${opening} ${middleWithConnector} ${closing}`;

    // Ensure word count is in target range
    review = this._adjustWordCount(review, sentiment, allTags);

    return review.trim();
  }

  /**
   * Generate a different variation of the review (for Regenerate button)
   * @param {number} rating - 1-5 star rating
   * @param {string[]} selectedTags - Array of selected experience tags
   * @param {string[]} improvementTags - Array of improvement tags
   * @param {string} previousReview - Previous review to avoid duplicating
   * @returns {string} New review variation
   */
  regenerate(rating, selectedTags = [], improvementTags = [], previousReview = "") {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const newReview = this.generate(rating, selectedTags, improvementTags);
      // Check similarity - if too similar, try again
      if (!this._isTooSimilar(newReview, previousReview)) {
        return newReview;
      }
      attempts++;
    }

    // If all attempts similar, return anyway
    return this.generate(rating, selectedTags, improvementTags);
  }

  /**
   * Determine sentiment category from rating
   */
  _getSentimentCategory(rating) {
    if (rating >= 5) return "positive";
    if (rating >= 4) return "veryGood";
    if (rating >= 3) return "neutral";
    if (rating >= 2) return "belowExpectations";
    return "negative";
  }

  /**
   * Format tags array into natural language string
   */
  _formatTags(tags) {
    if (!tags || tags.length === 0) {
      return "overall experience";
    }
    if (tags.length === 1) {
      return tags[0].toLowerCase();
    }
    if (tags.length === 2) {
      return `${tags[0].toLowerCase()} and ${tags[1].toLowerCase()}`;
    }
    // 3+ tags: "food, service, and ambience"
    const last = tags[tags.length - 1].toLowerCase();
    const others = tags.slice(0, -1).map(t => t.toLowerCase()).join(", ");
    return `${others}, and ${last}`;
  }

  /**
   * Pick random element from array
   */
  _pickRandom(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Adjust review word count to stay in target range
   */
  _adjustWordCount(review, sentiment, tags) {
    const words = review.split(/\s+/).length;
    const { min, max } = this.config.targetWordCount;

    // If too short and we have tags, expand middle section
    if (words < min && tags.length > 0) {
      const extraDetail = this._getExtraDetail(sentiment, tags);
      // Insert before closing sentence
      const parts = review.split(" ");
      const insertIndex = Math.floor(parts.length * 0.7);
      parts.splice(insertIndex, 0, extraDetail);
      review = parts.join(" ");
    }

    // If too long, truncate gracefully (rare with templates)
    if (words > max) {
      const sentences = review.match(/[^.!?]+[.!?]+/g) || [review];
      if (sentences.length > 2) {
        review = sentences.slice(0, 2).join(" ") + " " + sentences[sentences.length - 1];
      }
    }

    return review;
  }

  /**
   * Get extra detail sentence for expansion
   */
  _getExtraDetail(sentiment, tags) {
    const tag = tags[Math.floor(Math.random() * tags.length)].toLowerCase();
    const details = {
      positive: [
        `The ${tag} alone makes the visit worthwhile.`,
        `Honestly, the ${tag} is reason enough to come back.`,
        `I'm still thinking about the ${tag}.`
      ],
      veryGood: [
        `The ${tag} really impressed me.`,
        `Particularly enjoyed the ${tag}.`,
        `The ${tag} was a standout.`
      ],
      neutral: [
        `The ${tag} was fine.`,
        `Nothing special about the ${tag}, but adequate.`,
        `The ${tag} met basic expectations.`
      ],
      belowExpectations: [
        `The ${tag} particularly disappointed.`,
        `Expected much more from the ${tag}.`,
        `The ${tag} needs serious attention.`
      ],
      negative: [
        `The ${tag} was completely unacceptable.`,
        `I've never had ${tag} this bad.`,
        `The ${tag} ruined the whole experience.`
      ]
    };
    return this._pickRandom(details[sentiment] || details.neutral);
  }

  /**
   * Check if two reviews are too similar (simple word overlap check)
   */
  _isTooSimilar(review1, review2) {
    if (!review2) return false;
    const words1 = new Set(review1.toLowerCase().split(/\s+/).filter(w => w.length > 3));
    const words2 = review2.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const overlap = words2.filter(w => words1.has(w)).length;
    const similarity = overlap / Math.max(words1.size, words2.length);
    return similarity > 0.7; // 70% word overlap = too similar
  }
}

/**
 * Factory function for easy instantiation
 */
export function createReviewEngine(config) {
  return new ReviewEngine(config);
}

// Export for direct use
export default ReviewEngine;