# Mandi-Mitra Dashboard

An AI-assisted mandi intelligence dashboard crafted for the AI for Bharat Republic Day challenge. The app helps Indian farmers compare markets, read live alerts, and act on multilingual recommendations in a tricolour themed interface.

---

## 📂 Screenshots
<img width="307" height="443" alt="1" src="https://github.com/user-attachments/assets/84744492-a790-4882-a808-3fd284f8d12e" />
<img width="302" height="443" alt="2" src="https://github.com/user-attachments/assets/d91c1d83-1514-4ea6-b7b0-444dc3c56359" />
<img width="308" height="441" alt="3" src="https://github.com/user-attachments/assets/e10b7e04-e482-4014-a0bd-2c65351bad8e" />
<img width="310" height="442" alt="4" src="https://github.com/user-attachments/assets/628552eb-6a77-4439-9805-2f7f17f1e971" />
<img width="304" height="442" alt="5" src="https://github.com/user-attachments/assets/80cc4c47-841a-4079-8390-695753cce993" />
<img width="306" height="442" alt="6" src="https://github.com/user-attachments/assets/ee42b0d8-65a0-49dc-9ff0-53818e604e8b" />
<img width="307" height="444" alt="7" src="https://github.com/user-attachments/assets/8415467f-4fd0-415f-b2ae-6e094be6fca4" />
<img width="307" height="442" alt="8" src="https://github.com/user-attachments/assets/c8c435c1-9c7a-4a8e-8886-a1b8ea521cf1" />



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
