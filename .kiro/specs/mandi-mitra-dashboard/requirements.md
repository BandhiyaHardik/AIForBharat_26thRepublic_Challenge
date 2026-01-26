# Requirements Document

## Introduction

Mandi-Mitra is a mobile-responsive React dashboard designed to empower Indian farmers by providing AI-driven recommendations for selling produce at mandis (agricultural markets). The system aims to maximize farmer profits through real-time market intelligence, bilingual support, and smart routing recommendations, contributing to the Viksit Bharat 2047 vision.

## Glossary

- **Mandi**: Traditional Indian agricultural wholesale market where farmers sell produce
- **Mandi_System**: The complete Mandi-Mitra dashboard application
- **AI_Recommendation_Engine**: Component that analyzes market data and provides profit optimization suggestions
- **Market_Intelligence_Service**: Service providing real-time market prices, demand levels, and trading volumes
- **Bilingual_Interface**: User interface supporting both Gujarati and English languages
- **Profit_Calculator**: Component that calculates net profit after deducting all costs (fuel, taxes, labor, tolls, wait time)
- **Theme_Manager**: Component managing Republic Day theme and light/dark mode switching
- **AWS_Integration**: Backend services using AWS Bedrock for AI recommendations and real-time analytics

## Requirements

### Requirement 1: Header Display and Branding

**User Story:** As a farmer, I want to see a patriotic header with my identity and current time, so that I feel connected to the Viksit Bharat mission and have contextual information.

#### Acceptance Criteria

1. THE Mandi_System SHALL display a header with tricolor gradient background (saffron #FF671F, white #FFFFFF, green #046A38)
2. WHEN the header loads, THE Mandi_System SHALL show the app name "Mandi-Mitra: Digital Lifeline for Viksit Bharat" with Indian flag emoji
3. THE Mandi_System SHALL display "Viksit Bharat 2047" tagline prominently in the header
4. THE Mandi_System SHALL show farmer's name in both Gujarati (હરદીક પટેલ) and English formats
5. THE Mandi_System SHALL display current time in IST format with automatic updates

### Requirement 2: AI-Powered Profit Recommendations

**User Story:** As a farmer, I want AI-driven recommendations for the most profitable mandi, so that I can maximize my earnings from my produce.

#### Acceptance Criteria

1. WHEN the dashboard loads, THE AI_Recommendation_Engine SHALL analyze the farmer's 500kg load and provide profit recommendations
2. THE Mandi_System SHALL display bilingual recommendations in both Gujarati and English
3. THE AI_Recommendation_Engine SHALL show specific profit amount (₹24,000) after deducting transport costs
4. THE Mandi_System SHALL display AI confidence percentage (94%), Profit Margin (18%), and ROI (65%)
5. THE Mandi_System SHALL use gradient background (blue to purple) with sparkle icon for the recommendation card

### Requirement 3: Real-Time Market Intelligence

**User Story:** As a farmer, I want real-time market alerts and updates, so that I can make informed decisions about when and where to sell my produce.

#### Acceptance Criteria

1. THE Market_Intelligence_Service SHALL provide real-time market alerts with emoji indicators
2. WHEN market conditions change, THE Mandi_System SHALL display alerts for price changes ("📈 Kalupur prices up 8%")
3. THE Mandi_System SHALL show crowd level alerts ("⚡ Low crowd at Jamalpur") to help farmers avoid delays
4. THE Mandi_System SHALL display weather alerts ("🌧️ Rain at 11 AM") affecting market operations
5. THE Mandi_System SHALL show timestamps for each alert ("2 mins ago") with pulsing "LIVE" badge

### Requirement 4: Smart Mandi Comparison Grid

**User Story:** As a farmer, I want detailed comparison of different mandis with profit calculations, so that I can choose the most profitable option.

#### Acceptance Criteria

1. THE Mandi_System SHALL display exactly 3 mandi cards (Kalupur, Jamalpur, Naroda) in a responsive grid
2. FOR EACH mandi card, THE Mandi_System SHALL show distance in km and estimated travel time
3. THE Mandi_System SHALL display current price per kg with trending arrows (↗️↘️→)
4. THE AI_Recommendation_Engine SHALL provide AI Score (0-100) with color coding (green >80, yellow 60-80, red <60)
5. THE Mandi_System SHALL show demand level with colored dot indicators (green=high, yellow=medium, red=low)
6. THE Mandi_System SHALL display volume traded, wait time, and buyer count for each mandi
7. THE Profit_Calculator SHALL show detailed profit breakdown including revenue calculation and cost deductions
8. THE Mandi_System SHALL highlight the best mandi with gold badge and "Navigate to Best Deal" button

### Requirement 5: Comprehensive Cost Calculation

**User Story:** As a farmer, I want transparent cost breakdowns, so that I understand exactly how my profit is calculated.

#### Acceptance Criteria

1. THE Profit_Calculator SHALL calculate revenue as (Price per kg × 500kg load)
2. THE Profit_Calculator SHALL deduct fuel costs calculated as (Distance × 2 for round trip × ₹8/km)
3. THE Profit_Calculator SHALL subtract fixed costs: Mandi tax ₹200, Labor ₹150
4. THE Profit_Calculator SHALL include variable costs: Tolls and Wait time costs
5. THE Profit_Calculator SHALL display Net Profit in large bold text for easy visibility

### Requirement 6: Multilingual Support and Localization

**User Story:** As a Gujarati-speaking farmer, I want the interface in my native language, so that I can easily understand all information and recommendations.

#### Acceptance Criteria

1. THE Bilingual_Interface SHALL support both Gujarati and English languages
2. WHEN language is switched, THE Mandi_System SHALL translate all text content appropriately
3. THE Mandi_System SHALL maintain proper text rendering for Gujarati script
4. THE Bilingual_Interface SHALL preserve number formatting and currency symbols across languages
5. THE Mandi_System SHALL remember user's language preference for future sessions

### Requirement 7: Theme Management and Visual Design

**User Story:** As a user celebrating Republic Day, I want patriotic themes and the ability to switch between light/dark modes, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Theme_Manager SHALL provide Republic Day theme with tricolor elements
2. THE Mandi_System SHALL support both light and dark mode themes
3. WHEN theme is switched, THE Mandi_System SHALL update all UI components consistently
4. THE Theme_Manager SHALL use Indian color scheme (saffron #FF671F, white #FFFFFF, green #046A38)
5. THE Mandi_System SHALL include subtle animations: pulse for live elements, bounce for best choice badge

### Requirement 8: Mobile-Responsive Design

**User Story:** As a farmer using a mobile device, I want the dashboard to work perfectly on my phone, so that I can access market information while traveling to mandis.

#### Acceptance Criteria

1. THE Mandi_System SHALL implement mobile-first responsive design using Tailwind CSS
2. WHEN viewed on mobile devices, THE Mandi_System SHALL maintain full functionality and readability
3. THE Mandi_System SHALL use appropriate touch targets for mobile interaction
4. THE Mandi_System SHALL optimize layout for various screen sizes (mobile, tablet, desktop)
5. THE Mandi_System SHALL ensure fast loading and smooth performance on mobile networks

### Requirement 9: AWS Integration and Technology Stack

**User Story:** As a system administrator, I want robust cloud infrastructure with AI capabilities, so that the system can handle real-time data processing and provide accurate recommendations.

#### Acceptance Criteria

1. THE AWS_Integration SHALL use AWS Bedrock for AI-powered recommendations
2. THE Mandi_System SHALL implement real-time analytics for market data processing
3. THE AWS_Integration SHALL provide hyper-local intelligence for location-specific recommendations
4. THE Mandi_System SHALL display technology badges: AWS Bedrock, Real-time Analytics, Hyper-local Intelligence
5. THE AWS_Integration SHALL ensure high availability and scalability for farmer users

### Requirement 10: Viksit Bharat Branding and Mission

**User Story:** As a stakeholder in India's development, I want the app to reflect the Viksit Bharat 2047 mission, so that farmers feel part of the national development vision.

#### Acceptance Criteria

1. THE Mandi_System SHALL display "Empowering 86 million farmers" tagline in the footer
2. THE Mandi_System SHALL include tricolor border elements throughout the interface
3. THE Mandi_System SHALL use glassmorphism effects on cards for modern visual appeal
4. THE Mandi_System SHALL incorporate Lucide React icons: MapPin, TrendingUp, Navigation, Sparkles, Award, Bell
5. THE Mandi_System SHALL maintain consistent patriotic branding across all components