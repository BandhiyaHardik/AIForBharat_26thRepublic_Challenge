# 🇮🇳 Mandi-Mitra Dashboard

An AI-assisted mandi intelligence dashboard crafted for the AI for Bharat Republic Day challenge. The app helps Indian farmers compare markets, read live alerts, and act on multilingual recommendations in a tricolour themed interface.

---

## 📂 Screenshots

Drop exported screenshots into the `Images/` folder before publishing. The README assumes the following filenames:

| View | File |
|------|------|
| Mobile hero dashboard | `Images/1.png` |
| Desktop mandi comparison | `Images/2.png` |
| Market intelligence alerts | `Images/3.png` |
| Multilingual experience | `Images/4.png` |

> The repository currently ships with placeholder notes in `Images/README.md`. Replace them with actual PNG/JPG captures to activate the preview gallery.

```md
![Mobile Hero](./Images/1.png)
![Desktop Comparison](./Images/2.png)
![Market Intelligence](./Images/3.png)
![Multilingual Support](./Images/4.png)
```

---

## ✨ Highlights

- 🇮🇳 **Tricolour-first design** with glassmorphism cards and accessibility-friendly typography.
- 🤖 **AI recommendation engine** surfaces best mandi, profit margins, and ROI at a glance.
- 🗣️ **Eight-language coverage** enhanced by `react-i18next`, including RTL handling for Urdu and Arabic.
- ⚡ **Live market intelligence** stream shows crowd, price, weather, and transport signals with timestamps.
- 📱 **Responsive layout** optimized for farmers on low-cost smartphones.

---

## 🧱 Architecture

```
mandi-mitra-dashboard/
├─ Images/              # Screenshot drop-zone (1.png, 2.png, 3.png, 4.png ...)
├─ public/              # Static HTML shells for auxiliary flows (profile, navigation)
├─ src/
│  ├─ components/       # Dashboard UI components (cards, grids, panels, header)
│  ├─ contexts/         # Theme toggle provider
│  ├─ hooks/            # Translation helpers
│  ├─ i18n/             # i18next configuration
│  ├─ locales/          # JSON translations (en, hi, gu, ta, te, bn, ar, ur)
│  ├─ services/         # Mock data feeding cards and alerts
│  ├─ types/            # Domain models (farmer, mandi, profit)
│  ├─ utils/            # Profit calculator & formatting helpers
│  └─ App.tsx           # Root dashboard layout
├─ vite.config.ts       # Vite tooling configuration
└─ README.md            # Project overview
```

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Launch the dev server
npm run dev

# 3. Open the dashboard
#    http://localhost:5173
```

Production bundle:

```bash
npm run build
npm run preview
```

---

## 🧩 Feature Checklist

- [x] Hero metrics with AI confidence, price, distance, and demand badges
- [x] Mandi comparison grid with profit calculator integration
- [x] Live alert stream grouped by signal type (price, weather, crowd, transport)
- [x] Floating CTA for “Navigate to Deal” workflow
- [x] Theme-aware buttons, accessible color contrast, and focus states

---

## 🌐 Internationalisation

- **Supported locales:** English, Hindi, Gujarati, Tamil, Telugu, Bengali, Arabic, Urdu
- **RTL aware:** Arabic & Urdu use flipped layouts via `dir="rtl"`
- **Dynamic copy:** All dashboard strings flow through `useTranslation`
- **Fallbacks:** Safe English defaults when a key is missing

To add a new language:

1. Duplicate `src/locales/en/common.json`
2. Translate strings
3. Register the locale inside `src/i18n/index.ts`

---

## 🛠️ Tech Stack

| Layer | Tools |
|-------|-------|
| Framework | React 18 + TypeScript |
| Bundler | Vite |
| Styling | Tailwind utility classes + custom CSS tokens |
| Icons | `lucide-react` |
| State | Lightweight React state + contexts |
| Internationalisation | `react-i18next` |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-idea`)
3. Commit (`git commit -m "Add amazing idea"`)
4. Push and open a pull request

Ideas welcome around:

- Expanding language coverage
- Connecting to live mandi APIs
- Voice or WhatsApp bot integrations for outreach
- Offline-first/PWA capabilities for low-connectivity regions

---

## � License

This codebase is released under the MIT License. See `LICENSE` for the complete text.

---

## 🙏 Acknowledgements

- Farmers and agri-cooperatives who inspired the real-world requirements
- AI for Bharat Republic Day organizers for spotlighting grassroots innovation
- Open-source maintainers whose libraries underpin this dashboard

**Built with pride for Bharat. Jai Hind! 🇮🇳**