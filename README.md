# PantryCoach 🥗

A minimalist mobile-first wellness app that helps you track calories, manage your pantry, and get recipe suggestions.

## Features

### 🏠 Home Dashboard
- **Daily Calorie Progress Circle**: Visual progress tracking with smooth animations
- **Macro Summary Bars**: Track protein, carbs, and fats
- **Streak Tracking**: Maintain your calorie goal streak
- **Expiring Soon Alerts**: See pantry items that need attention
- **Quick Actions**: Fast access to log meals, view pantry, and get recipes

### 🍽️ Meals Tracking
- **Voice Input**: Use your microphone to describe meals (Web Speech API)
- **AI Meal Analysis**: Automatic calorie and macro estimation
- **Health Scoring**: Get a health score (0-100) for each meal
- **Daily Summary**: View all meals logged today
- **Recipe Suggestions**: Get AI-powered recipes based on your pantry

### 🥫 Pantry Management
- **Category Organization**: Group items by Meat, Produce, Dairy, Grains, Snacks, Condiments, Other
- **Expiry Tracking**: Visual indicators for ok/expiring/expired items
- **Easy Add/Delete**: Simple forms to manage your inventory
- **Smart Alerts**: Pulsing animations for items expiring soon

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom pastel wellness theme
- **State Management**: React hooks + localStorage
- **AI Integration**: OpenAI GPT (with mock fallback)
- **Voice Input**: Web Speech API

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Copy environment file (optional)
cp .env.example .env

# Add your OpenAI API key to .env (optional)
# If not set, the app will use mock data
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000 on your phone or mobile browser
```

### Build for Production

```bash
# Build the app
npm run build

# Start production server
npm start
```

## Configuration

### AI Integration (Optional)

PantryCoach works perfectly without an API key using mock data. To enable real AI analysis:

1. Get an OpenAI API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add it to `.env`:
   ```
   OPENAI_API_KEY=your_key_here
   ```
3. Restart the dev server

### Default Goals

The app starts with these default daily goals:
- **Calories**: 2000 kcal
- **Protein**: 150g
- **Carbs**: 200g
- **Fats**: 65g

You can modify these in `lib/storage.ts` in the `DEFAULT_USER_SETTINGS` object.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── analyzeMeal/    # AI meal analysis endpoint
│   │   └── suggestRecipe/  # AI recipe suggestions endpoint
│   ├── meals/              # Meals tracking page
│   ├── pantry/             # Pantry management page
│   ├── layout.tsx          # Root layout with navigation
│   ├── page.tsx            # Home dashboard
│   └── globals.css         # Global styles
├── components/             # Reusable UI components
│   ├── BottomNav.tsx       # Mobile navigation bar
│   ├── Button.tsx          # Button component
│   ├── CalorieCircle.tsx   # Animated progress circle
│   ├── Card.tsx            # Card container
│   ├── MobileOnly.tsx      # Mobile-first wrapper
│   └── ProgressBar.tsx     # Macro progress bars
├── hooks/                  # Custom React hooks
│   ├── useMeals.ts         # Meals state management
│   ├── usePantry.ts        # Pantry state management
│   ├── useSpeechRecognition.ts  # Voice input
│   └── useUserSettings.ts  # User settings
├── lib/                    # Utilities
│   ├── storage.ts          # localStorage operations
│   └── utils.ts            # Helper functions
└── types.ts                # TypeScript type definitions
```

## Design Philosophy

### Mobile-First
- Designed primarily for mobile devices
- Desktop shows a friendly message to use mobile
- Thumb-friendly buttons and touch interactions

### Wellness Aesthetic
- Soft pastel color palette (greens, blues, neutrals)
- Plenty of white space
- Rounded corners and subtle shadows
- Smooth, calming animations

### User Experience
- Professional but warm tone
- Motivational messages
- Simple, intuitive navigation
- Fast, responsive interactions

## Browser Support

- **Voice Input**: Chrome, Edge, Safari (with webkit prefix)
- **localStorage**: All modern browsers
- **Mobile**: iOS Safari, Chrome Android, Samsung Internet

## Development Notes

### Data Persistence
- All data is stored in browser localStorage
- No backend required for MVP
- Data persists across sessions
- Clear browser data to reset

### Animations
- CSS transitions for smooth interactions
- SVG-based progress circle with animated fill
- Subtle pulse animation for expiring items
- No heavy JavaScript animations

### Accessibility
- Semantic HTML throughout
- Proper form labels
- Color contrast meets WCAG standards
- Keyboard navigation support

## Future Enhancements

Potential features for future versions:
- Backend database for multi-device sync
- Barcode scanning for pantry items
- Meal photo recognition
- Shopping list generation
- Meal planning calendar
- Social features and challenges
- Export data to CSV/PDF
- Dark mode support

## License

MIT

## Author

Built with ❤️ for wellness enthusiasts
