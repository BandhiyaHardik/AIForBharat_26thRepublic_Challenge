# Design Document: Mandi-Mitra Dashboard

## Overview

Mandi-Mitra is a mobile-responsive React dashboard that empowers Indian farmers through AI-driven market intelligence and profit optimization. The system provides real-time recommendations for selling produce at mandis (agricultural markets), supporting the Viksit Bharat 2047 vision through technology-enabled agricultural transformation.

The dashboard combines modern web technologies with culturally relevant design elements, featuring multilingual support for all languages, patriotic theming, and comprehensive profit calculations to help farmers maximize their earnings.

## Architecture

### Technology Stack
- **Frontend**: React with TypeScript for type safety and maintainability
- **Styling**: Tailwind CSS for responsive, mobile-first design
- **Icons**: Lucide React for consistent iconography
- **Backend**: AWS Bedrock for AI recommendations
- **Analytics**: Real-time market data processing
- **Deployment**: Cloud-native architecture for scalability

### System Architecture
```mermaid
graph TB
    A[React Dashboard] --> B[AI Recommendation Engine]
    A --> C[Market Intelligence Service]
    A --> D[Theme Manager]
    A --> E[Multilingual Interface]
    
    B --> F[AWS Bedrock]
    C --> G[Real-time Market Data]
    D --> H[Light/Dark Themes]
    E --> I[All Languages Support]
    
    F --> J[Profit Calculations]
    G --> K[Market Alerts]
    H --> L[Republic Day Theme]
    I --> M[Localized Content]
```

## Components and Interfaces

### Core Components

#### 1. Header Component
**Purpose**: Display patriotic branding and farmer identity
- Tricolor gradient background (saffron #FF671F, white #FFFFFF, green #046A38)
- App name with Indian flag emoji
- Viksit Bharat 2047 tagline
- Farmer name in multilingual format (supporting all languages)
- Real-time IST clock with auto-updates

#### 2. AI Recommendation Card
**Purpose**: Primary profit optimization display
- Gradient background (blue to purple) with sparkle icon
- Multilingual recommendation text (supporting all languages)
- Profit amount display (₹24,000 after costs)
- Confidence metrics: AI Score (94%), Profit Margin (18%), ROI (65%)
- Glassmorphism effects for modern appeal

#### 3. Market Intelligence Panel
**Purpose**: Real-time market alerts and updates
- Live badge with pulsing animation
- Emoji-coded alerts for different market conditions
- Timestamp display for each alert
- Color-coded priority system

#### 4. Mandi Comparison Grid
**Purpose**: Detailed comparison of market options
- Responsive 3-card layout (Kalupur, Jamalpur, Naroda)
- Distance and travel time display
- Price trends with directional arrows
- AI scoring with color coding (green >80, yellow 60-80, red <60)
- Demand indicators with colored dots
- Volume, wait time, and buyer metrics
- Best choice highlighting with gold badge

#### 5. Profit Calculator
**Purpose**: Transparent cost breakdown
- Revenue calculation display
- Itemized cost deductions
- Net profit in prominent typography
- Interactive cost breakdown tooltips

### Interface Specifications

#### Multilingual Interface
- Language selection component supporting all languages
- Dynamic text rendering for various scripts (Latin, Devanagari, Arabic, etc.)
- Preserved formatting across all languages
- Session-based language preference storage
- Automatic language detection based on user locale
- Right-to-left (RTL) support for Arabic, Hebrew, and other RTL languages

#### Theme Manager
- Republic Day theme with tricolor elements
- Light/dark mode toggle
- Consistent component theming
- Smooth transition animations

## Data Models

### Farmer Profile
```typescript
interface FarmerProfile {
  name: {
    [languageCode: string]: string; // Support for all languages
  };
  location: string;
  currentLoad: number; // kg
  preferredLanguage: string; // ISO language code (e.g., 'en', 'gu', 'hi', 'ta', etc.)
  textDirection: 'ltr' | 'rtl'; // Support for RTL languages
}
```

### Mandi Data
```typescript
interface MandiData {
  id: string;
  name: string;
  distance: number; // km
  travelTime: number; // minutes
  currentPrice: number; // per kg
  priceChange: 'up' | 'down' | 'stable';
  aiScore: number; // 0-100
  demandLevel: 'high' | 'medium' | 'low';
  volumeTraded: number;
  waitTime: number; // minutes
  buyerCount: number;
  isBestChoice: boolean;
}
```

### Market Alert
```typescript
interface MarketAlert {
  id: string;
  type: 'price' | 'crowd' | 'weather';
  message: string;
  emoji: string;
  timestamp: Date;
  priority: 'high' | 'medium' | 'low';
}
```

### Profit Calculation
```typescript
interface ProfitCalculation {
  revenue: number;
  costs: {
    fuel: number;
    mandiTax: number;
    labor: number;
    tolls: number;
    waitTime: number;
  };
  netProfit: number;
  profitMargin: number;
  roi: number;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before writing the correctness properties, I need to analyze the acceptance criteria to determine which ones are testable as properties.

<function_calls>
<invoke name="prework">
<parameter name="featureName">mandi-mitra-dashboard

After reviewing all the testable properties from the prework analysis, I can consolidate many similar properties to avoid redundancy:

**Property Reflection:**
- Properties 1.1-1.5 (header elements) can be combined into a comprehensive header validation property
- Properties 2.1-2.5 (AI recommendations) can be combined into a comprehensive recommendation display property  
- Properties 3.1-3.5 (market alerts) can be combined into a comprehensive alert system property
- Properties 4.1-4.8 (mandi cards) can be combined into a comprehensive mandi display property
- Properties 5.1-5.5 (profit calculations) can be combined into comprehensive calculation properties
- Properties 6.1-6.5 (bilingual support) can be combined into comprehensive language properties
- Properties 7.1-7.5 (theming) can be combined into comprehensive theme properties
- Properties 8.1-8.4 (responsive design) can be combined into comprehensive responsive properties
- Properties 9.1-9.4 (AWS integration) can be combined where appropriate
- Properties 10.1-10.5 (branding) can be combined into comprehensive branding properties

### Core Properties

**Property 1: Header Display Completeness**
*For any* dashboard load, the header should display all required elements: tricolor gradient background, app name with flag emoji, Viksit Bharat tagline, farmer name in user's preferred language, and current IST time
**Validates: Requirements 1.1, 1.2, 1.3, 1.4, 1.5**

**Property 2: AI Recommendation Display**
*For any* farmer profile with 500kg load, the AI recommendation card should display profit amount, confidence metrics (AI score, profit margin, ROI), text in user's preferred language, and proper styling with gradient background and sparkle icon
**Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5**

**Property 3: Market Alert System**
*For any* set of market conditions, alerts should be generated with appropriate emoji indicators, timestamps, live badges, and cover all alert types (price, crowd, weather)
**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

**Property 4: Mandi Card Completeness**
*For any* set of mandi data, exactly 3 mandi cards should be displayed with all required information: distance, travel time, price with trends, AI score with color coding, demand indicators, volume/wait/buyer data, and best choice highlighting
**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8**

**Property 5: Revenue Calculation Accuracy**
*For any* price per kg value, revenue should be calculated as (price × 500kg load)
**Validates: Requirements 5.1**

**Property 6: Fuel Cost Calculation Accuracy**
*For any* distance value, fuel cost should be calculated as (distance × 2 × ₹8/km) for round trip
**Validates: Requirements 5.2**

**Property 7: Fixed Cost Deduction**
*For any* profit calculation, fixed costs of ₹200 (mandi tax) and ₹150 (labor) should be deducted
**Validates: Requirements 5.3**

**Property 8: Variable Cost Inclusion**
*For any* profit calculation, variable costs (tolls and wait time) should be included in the total cost calculation
**Validates: Requirements 5.4**

**Property 9: Net Profit Display Styling**
*For any* profit calculation result, net profit should be displayed in large bold text for visibility
**Validates: Requirements 5.5**

**Property 10: Language Support Completeness**
*For any* language selection from supported languages, all text content should be translated appropriately while preserving number formatting and currency symbols
**Validates: Requirements 6.1, 6.2, 6.4**

**Property 11: Script Rendering Support**
*For any* text content in any supported script (Latin, Devanagari, Arabic, etc.), characters should render properly without display issues and support appropriate text direction (LTR/RTL)
**Validates: Requirements 6.3**

**Property 12: Language Preference Persistence**
*For any* language selection, the preference should be remembered across browser sessions
**Validates: Requirements 6.5**

**Property 13: Theme System Completeness**
*For any* theme selection (light/dark/Republic Day), all UI components should update consistently with appropriate colors and tricolor elements
**Validates: Requirements 7.1, 7.2, 7.3, 7.4**

**Property 14: Animation Implementation**
*For any* UI state, appropriate animations should be applied: pulse for live elements and bounce for best choice badges
**Validates: Requirements 7.5**

**Property 15: Responsive Design Implementation**
*For any* screen size (mobile, tablet, desktop), the layout should be responsive using Tailwind CSS with appropriate touch targets and maintained functionality
**Validates: Requirements 8.1, 8.2, 8.3, 8.4**

**Property 16: AWS Integration Functionality**
*For any* recommendation request, the system should use AWS Bedrock for AI processing and provide location-specific recommendations
**Validates: Requirements 9.1, 9.3**

**Property 17: Real-time Analytics Implementation**
*For any* market data update, the system should process data in real-time and update displays accordingly
**Validates: Requirements 9.2**

**Property 18: Technology Badge Display**
*For any* dashboard load, technology badges (AWS Bedrock, Real-time Analytics, Hyper-local Intelligence) should be displayed
**Validates: Requirements 9.4**

**Property 19: Footer Branding Display**
*For any* dashboard load, the footer should display "Empowering 86 million farmers" tagline
**Validates: Requirements 10.1**

**Property 20: Patriotic Branding Consistency**
*For any* UI component, tricolor border elements, glassmorphism effects, and consistent patriotic branding should be maintained throughout
**Validates: Requirements 10.2, 10.3, 10.5**

**Property 21: Icon Implementation**
*For any* UI component requiring icons, the specified Lucide React icons (MapPin, TrendingUp, Navigation, Sparkles, Award, Bell) should be used
**Validates: Requirements 10.4**

## Error Handling

### Input Validation
- **Farmer Profile Validation**: Ensure farmer name exists in user's preferred language before display
- **Market Data Validation**: Validate all numeric values (prices, distances, scores) are within expected ranges
- **Language Selection**: Fallback to English if preferred language translation is unavailable
- **Script Support**: Validate proper rendering for all supported scripts and text directions
- **Theme Selection**: Fallback to light theme if theme loading fails

### Network Error Handling
- **AWS Bedrock Connectivity**: Display fallback recommendations if AI service is unavailable
- **Market Data Failures**: Show cached data with appropriate staleness indicators
- **Real-time Updates**: Graceful degradation to periodic updates if WebSocket connection fails

### UI Error States
- **Loading States**: Show skeleton loaders for all major components during data fetching
- **Empty States**: Display appropriate messages when no market data is available
- **Error Boundaries**: Catch and display user-friendly error messages for component failures

### Data Consistency
- **Calculation Errors**: Validate all profit calculations and show error states for invalid results
- **Currency Formatting**: Ensure consistent currency display across all components
- **Time Zone Handling**: Maintain IST display regardless of user's system timezone

## Testing Strategy

### Dual Testing Approach
The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests**: Focus on specific examples, edge cases, and error conditions
- Component rendering with specific props
- User interaction flows (clicks, form submissions)
- Error boundary behavior
- Integration points between components

**Property-Based Tests**: Verify universal properties across all inputs using **fast-check** library
- Each property test will run minimum 100 iterations
- Tests will be tagged with format: **Feature: mandi-mitra-dashboard, Property {number}: {property_text}**
- Properties validate correctness across wide input ranges through randomization

### Testing Configuration
- **Framework**: Jest with React Testing Library for unit tests
- **Property Testing**: fast-check library for property-based testing
- **Coverage**: Minimum 90% code coverage for all components
- **Performance**: Lighthouse CI for mobile performance validation
- **Accessibility**: axe-core for WCAG compliance testing

### Test Organization
- **Component Tests**: Co-located with components using `.test.tsx` suffix
- **Integration Tests**: Separate test directory for cross-component interactions
- **Property Tests**: Dedicated property test files with clear property annotations
- **E2E Tests**: Playwright for critical user journeys

The combination of unit and property tests ensures both concrete bug detection and general correctness validation across the entire input space.

### Multilingual Architecture Enhancements

**Comprehensive Language Support:**
- **i18n Framework**: React-i18next for robust internationalization
- **Language Detection**: Automatic detection based on browser locale with manual override
- **Script Support**: Full support for Latin, Devanagari, Arabic, Cyrillic, and other major scripts
- **RTL Languages**: Right-to-left text direction support for Arabic, Hebrew, Urdu, and Persian
- **Font Loading**: Dynamic font loading for optimal rendering of all supported scripts
- **Cultural Adaptation**: Number formatting, date/time display, and currency symbols adapted per locale

**Technical Implementation:**
- Translation files organized by language code (ISO 639-1)
- Lazy loading of translation resources for performance
- Fallback chain: Preferred Language → English → System Default
- Context-aware translations for agricultural terminology
- Pluralization rules for different languages
- Gender-specific translations where applicable

This multilingual architecture ensures that farmers from all linguistic backgrounds across India and beyond can effectively use the Mandi-Mitra dashboard in their native language.