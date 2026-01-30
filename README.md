# Voice Command Shopping Assistant

A voice-based shopping list manager with smart suggestions, built with React, TypeScript, and the Web Speech API.

![Voice Shopping Assistant](https://img.shields.io/badge/Voice-Enabled-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![React](https://img.shields.io/badge/React-18.2-61dafb)

## 🎯 Features

### 1. Voice Input
- **Voice Command Recognition**: Add items using natural voice commands ("Add milk", "Buy 3 apples")
- **Natural Language Processing**: Understands varied phrases ("I need bananas" vs "Add bananas to my list")
- **Multilingual Support**: 10 languages including English, Spanish, French, German, Italian, Portuguese, Hindi, Japanese, and Chinese

### 2. Smart Suggestions
- **Product Recommendations**: Based on shopping history and frequency
- **Seasonal Recommendations**: Suggests in-season produce
- **Frequently Bought Together**: Recommends items commonly purchased together
- **Substitutes**: Offers healthier or alternative options

### 3. Shopping List Management
- **Add/Remove Items**: Via voice or manual input
- **Auto-Categorization**: Items automatically sorted by category (dairy, produce, etc.)
- **Quantity Management**: Specify quantities ("Add 2 bottles of water")
- **Check/Uncheck**: Mark items as purchased
- **Undo Support**: Reverse recent actions

### 4. Voice-Activated Search
- **Item Search**: Find products by name, brand, or attributes
- **Price Filtering**: "Find toothpaste under $5"
- **Attribute Filtering**: "Find organic apples"

### 5. Modern UI/UX
- **Minimalist Design**: Clean, distraction-free interface
- **Real-time Feedback**: Visual confirmation of recognized commands
- **Mobile-Optimized**: Responsive design for all devices
- **Offline Support**: Data persisted in localStorage

## 🛠 Technical Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Context + useReducer
- **Voice Recognition**: Web Speech API (browser-native)
- **Speech Synthesis**: Web Speech Synthesis API
- **Storage**: localStorage (can be extended to cloud services)

## 📁 Project Structure

```
src/
├── components/
│   ├── VoiceInput/      # Voice recognition UI
│   ├── ShoppingList/    # List display and management
│   ├── Suggestions/     # Smart recommendations
│   ├── SearchBar/       # Voice-activated search
│   └── UI/              # Notifications, loading states
├── hooks/
│   ├── useVoiceRecognition.ts  # Web Speech API wrapper
│   └── useSpeechSynthesis.ts   # Text-to-speech
├── services/
│   ├── nlpService.ts           # Command parsing & NLP
│   ├── suggestionService.ts    # Smart recommendations
│   └── storageService.ts       # Persistence layer
├── context/
│   └── ShoppingContext.tsx     # Global state management
├── data/
│   └── products.ts             # Product database (100+ items)
└── types/
    └── index.ts                # TypeScript definitions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- A modern browser (Chrome, Edge, or Safari for voice support)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Usage

1. **Voice Commands**: Click the microphone button and speak:
   - "Add milk" - Adds milk to your list
   - "Buy 3 apples" - Adds 3 apples
   - "Remove bread" - Removes bread from list
   - "Check eggs" - Marks eggs as purchased
   - "Clear list" - Removes all items
   - "Undo" - Reverses last action

2. **Search**: Type or say:
   - "Find organic apples"
   - "Search toothpaste under $5"

3. **Manual Input**: Use the search bar to type and add items

## 🎨 Design Approach

### Voice Recognition
- Uses the **Web Speech API** for browser-native voice recognition (no external services needed)
- Continuous listening mode with interim results for real-time feedback
- Graceful fallback for unsupported browsers

### Natural Language Processing
- Pattern-based command parsing with regex
- Supports multiple phrase variations per command
- Extracts quantities, units, and product attributes
- Multi-language command patterns

### Smart Suggestions Algorithm
1. **Running Low**: Tracks purchase frequency and suggests items when overdue
2. **Frequently Bought**: Common product pairings (bread → butter)
3. **Seasonal**: Month-based produce recommendations
4. **Substitutes**: Healthier alternatives

### State Management
- Centralized state with React Context
- Undo/redo stack for action reversal
- Automatic persistence to localStorage
- Optimistic updates with error handling

## 🌐 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Deploy the `dist` folder
```

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase init hosting
npm run build
firebase deploy
```

### AWS Amplify
1. Connect your GitHub repository
2. Amplify auto-detects Vite configuration
3. Deploy automatically on push

## 🔧 Configuration

### Adding New Products
Edit `src/data/products.ts`:

```typescript
{
  id: 'new-product',
  name: 'new product',
  category: 'pantry',
  keywords: ['keyword1', 'keyword2'],
  substitutes: ['alternative1'],
  avgPrice: 5.0,
  units: ['piece', 'box'],
}
```

### Adding Languages
Edit `src/services/nlpService.ts`:

```typescript
COMMAND_PATTERNS['new-lang'] = {
  add: [/pattern/i],
  remove: [/pattern/i],
  // ... other commands
}
```

## 📝 API Reference

### useVoiceRecognition Hook
```typescript
const { 
  state,           // { isListening, transcript, error, language }
  startListening,  // Start voice recognition
  stopListening,   // Stop voice recognition
  setLanguage,     // Change recognition language
  isSupported      // Browser support check
} = useVoiceRecognition();
```

### Shopping Context
```typescript
const {
  state,              // { items, suggestions, notifications }
  addItem,            // Add single item
  addItems,           // Add multiple items
  removeItem,         // Remove by ID
  checkItem,          // Mark as purchased
  clearList,          // Clear all items
  undo,               // Undo last action
  addNotification     // Show notification
} = useShoppingContext();
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

Built with ❤️ using React, TypeScript, and the Web Speech API
