# Smart Google Review Generator

A universal, mobile-first Google Review Generator that allows customers to generate personalized reviews based on their star rating and selected experience tags — without having to manually write a review.

## ✨ Features

- **Interactive Star Rating** — 5 animated stars with dynamic sentiment labels
- **Experience Tags** — Multi-select chips for positive experiences (3-5 stars)
- **Improvement Tags** — Contextual tags for negative feedback (1-2 stars)
- **Smart Review Generation** — Template-based engine with natural language variation
- **Regenerate Variations** — Different wording, same meaning
- **Editable Review** — Customers can modify before posting
- **One-Click Google Integration** — Auto-copies to clipboard, opens Google review page
- **Universal Configuration** — Single `config.js` file adapts to any business
- **Premium UI/UX** — Modern, accessible, mobile-first design
- **Zero Dependencies** — Vanilla HTML/CSS/JS, no build step required

## 🚀 Quick Start

### 1. Configure for Your Business

Edit `config.js` with your business details:

```javascript
export const BUSINESS_CONFIG = {
  businessName: "YOUR BUSINESS NAME",
  businessCategory: "Restaurant", // or Cafe, Hotel, Salon, etc.
  businessLogo: "/logos/your-logo.jpg",
  
  // Get this from Google Maps: Search your business → Share → Copy link
  googleReviewUrl: "https://www.google.com/maps/place/YOUR_BUSINESS/...",
  
  primaryColor: "#YOUR_BRAND_COLOR",
  // ... other theme colors
  
  experienceTags: ["Food", "Service", "Ambience", ...],
  improvementTags: ["Food Quality", "Service Speed", "Waiting Time", ...],
};
```

### 2. Deploy

Upload the `review-generator` folder to any static host:
- **GitHub Pages** — Push to repo, enable Pages in settings
- **Netlify** — Drag & drop the folder
- **Vercel** — `vercel deploy review-generator`
- **Cloudflare Pages** — Connect repo, deploy
- **Any web server** — Apache, Nginx, Caddy, etc.

### 3. Test

Open the deployed URL and verify:
- [ ] Stars animate and show correct labels
- [ ] Tags appear based on rating (experience for 3-5, improvement for 1-2)
- [ ] Review generates with selected tags included
- [ ] Regenerate produces different variation
- [ ] "Leave a Review on Google" copies text and opens your Google page
- [ ] Toast notifications appear
- [ ] Works on mobile and desktop

## 📁 Project Structure

```
review-generator/
├── index.html          # Main HTML structure
├── style.css           # Complete styling (mobile-first, themed)
├── script.js           # Application logic & UI orchestration
├── config.js           # Business configuration (EDIT THIS)
├── review-engine.js    # Review generation engine (modular)
└── README.md           # This file
```

## ⚙️ Configuration Reference

### Required Settings

| Property | Type | Description |
|----------|------|-------------|
| `businessName` | string | Your business name |
| `businessCategory` | string | Category (Restaurant, Cafe, Hotel, etc.) |
| `googleReviewUrl` | string | Full Google Maps review URL |

### Theme Colors

| Property | Default | Description |
|----------|---------|-------------|
| `primaryColor` | `#ff8415` | Main brand color (stars, buttons) |
| `secondaryColor` | `#1a1a2e` | Secondary color (text, borders) |
| `backgroundColor` | `#fafafa` | Page background |
| `cardBackground` | `#ffffff` | Card backgrounds |
| `textPrimary` | `#1a1a2e` | Primary text |
| `textSecondary` | `#6b7280` | Secondary text |
| `textMuted` | `#9ca3af` | Muted text |

### Tags

| Property | Type | Description |
|----------|------|-------------|
| `experienceTags` | string[] | Positive experience tags (3-5 stars) |
| `improvementTags` | string[] | Improvement tags (1-2 stars) |

### Rating Labels

Customize the text shown under stars:

```javascript
ratingLabels: {
  1: "Very Disappointing",
  2: "Below Expectations",
  3: "Average",
  4: "Very Good",
  5: "Excellent"
}
```

### Feature Flags

```javascript
enableRegenerate: true,        // Show Regenerate button
enableEditReview: true,        // Allow editing generated review
enableToastNotifications: true, // Show toast messages
autoCopyToClipboard: true,     // Auto-copy on Google click
openGoogleInNewTab: true       // Open in new tab
```

## 🎯 How It Works

### Review Generation Engine

The `ReviewEngine` class (`review-engine.js`) uses a template-based approach:

1. **Sentiment Categories** — 5 tiers: positive (5★), veryGood (4★), neutral (3★), belowExpectations (2★), negative (1★)
2. **Sentence Templates** — Each tier has openings, middles, closings with `{{tags}}` and `{{business}}` placeholders
3. **Random Selection** — Picks random templates for variation
4. **Connector Words** — Smooth transitions between sentences
5. **Word Count Control** — Targets 25-60 words, expands/truncates as needed
6. **Regenerate Logic** — Avoids >70% word overlap with previous version

### Extending for AI Integration

The engine is designed for future AI enhancement:

```javascript
// Current: Template-based
const engine = new ReviewEngine(config);
const review = engine.generate(rating, tags);

// Future: AI-powered (swap implementation)
class AIReviewEngine extends ReviewEngine {
  async generate(rating, tags) {
    const prompt = this.buildPrompt(rating, tags);
    return await callLLM(prompt); // Your AI API
  }
}
```

## 🎨 Customization

### Adding Custom Tags

Edit `config.js`:

```javascript
experienceTags: [
  "Food Quality",
  "Taste & Flavour",
  "Portion Size",
  "Ambience",
  "Staff Behaviour",
  "Service Speed",
  "Hygiene & Cleanliness",
  "Value for Money",
  "Presentation",
  "Authenticity",
  "Your Custom Tag"  // Add here
],
```

### Modifying Review Templates

Edit `review-engine.js` → `_initializeTemplates()`:

```javascript
positive: {
  openings: [
    "Your custom opening template with {{tags}} and {{business}}",
    // Add more variations
  ],
  middles: [...],
  closings: [...]
}
```

### Styling Changes

CSS custom properties in `style.css` (or override via `config.js`):

```css
:root {
  --radius-lg: 20px;        // Rounder cards
  --shadow-md: 0 8px 32px;  // Deeper shadows
  --transition-base: 300ms; // Slower animations
}
```

## ♿ Accessibility

- Semantic HTML5 structure
- ARIA labels and roles throughout
- Keyboard navigation for stars and tags
- Focus visible states
- Reduced motion support
- High contrast mode support
- Screen reader friendly (live regions for toasts, rating changes)
- Color contrast ratios meet WCAG AA

## 🌐 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+
- Mobile Safari (iOS 13.4+)
- Chrome for Android

**Clipboard API** requires HTTPS (or localhost). Falls back to `document.execCommand` for older browsers.

## 📱 Mobile-First Design

- Touch targets ≥ 44×44px
- Viewport meta tag configured
- No horizontal scrolling
- Responsive typography (clamp)
- Optimized tap highlights
- Smooth 60fps animations

## 🔒 Privacy & Security

- **No tracking** — No analytics, no cookies, no third-party scripts
- **No data storage** — Everything runs client-side
- **No review submission** — Only generates text, opens Google page
- **No fake reviews** — Customer must manually post on Google
- **HTTPS required** — For Clipboard API and secure Google redirect

## 🐛 Troubleshooting

### "Google Review URL not configured"
→ Add your Google review URL to `config.js`

### Stars not animating
→ Check `prefers-reduced-motion` browser setting

### Clipboard not working
→ Must be on HTTPS (or localhost)
→ Check browser permissions for clipboard

### Tags not switching at 3 stars
→ Verify `experienceTags` and `improvementTags` arrays in config

### Review too short/long
→ Adjust `targetWordCount` in config
→ Add more template variations in review-engine.js

## 📄 License

MIT License — Free for personal and commercial use.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly (mobile + desktop, all 5 ratings)
5. Submit a PR

## 📞 Support

For issues or questions, open a GitHub issue or contact the maintainer.

---

**Built for SINGH'S CHAAP** — *Authentic Tandoori Chaap from Jaipur* 🧡