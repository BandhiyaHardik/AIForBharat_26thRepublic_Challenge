# Mandi-Mitra Dashboard 🇮🇳

**Digital Lifeline for Viksit Bharat**

A mobile-responsive React dashboard that empowers Indian farmers through AI-driven market intelligence and profit optimization recommendations.

## Features

- 🤖 **AI-Powered Recommendations**: Smart profit optimization using AWS Bedrock
- 🌍 **Multilingual Support**: Full support for all major Indian languages and RTL scripts
- 📱 **Mobile-First Design**: Responsive design optimized for farmers on mobile devices
- 🎨 **Patriotic Theming**: Republic Day theme with tricolor elements
- 📊 **Real-Time Market Intelligence**: Live market alerts and price updates
- 💰 **Transparent Cost Calculations**: Detailed profit breakdowns with all costs
- 🏪 **Smart Mandi Comparison**: Compare multiple mandis with AI scoring

## Technology Stack

- **Frontend**: React 19 with TypeScript
- **Styling**: Tailwind CSS with custom tricolor theme
- **Icons**: Lucide React
- **Internationalization**: React-i18next
- **Testing**: Fast-check for property-based testing
- **Backend**: AWS Bedrock for AI recommendations
- **Build Tool**: Vite

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. In a second terminal start the local API (handles login, profile updates, photo uploads):
   ```bash
   npm run server
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

The local API persists profile data and uploaded photos inside `server/data/`. The `uploads/` folder is ignored from version control so developer-specific content stays local.

## Project Structure

```
src/
├── components/     # React components
├── types/         # TypeScript type definitions
├── utils/         # Utility functions
├── services/      # API and external services
├── locales/       # Translation files
└── assets/        # Static assets
```

## Contributing to Viksit Bharat 2047

This project is part of India's vision for a developed nation by 2047. Every contribution helps empower our 86 million farmers with technology and AI-driven insights.

## License

Built with ❤️ for Indian farmers and the Viksit Bharat mission.