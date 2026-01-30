// Shopping List Item
export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: ItemCategory;
  checked: boolean;
  addedAt: Date;
  price?: number;
  brand?: string;
  notes?: string;
}

// Item Categories for organization
export type ItemCategory =
  | 'produce'
  | 'dairy'
  | 'meat'
  | 'seafood'
  | 'bakery'
  | 'frozen'
  | 'pantry'
  | 'beverages'
  | 'snacks'
  | 'household'
  | 'personal-care'
  | 'baby'
  | 'pet'
  | 'other';

// Category display information
export const CATEGORY_INFO: Record<ItemCategory, { label: string; emoji: string; color: string }> = {
  produce: { label: 'Produce', emoji: '🥬', color: 'bg-green-100 text-green-800' },
  dairy: { label: 'Dairy', emoji: '🥛', color: 'bg-blue-100 text-blue-800' },
  meat: { label: 'Meat', emoji: '🥩', color: 'bg-red-100 text-red-800' },
  seafood: { label: 'Seafood', emoji: '🐟', color: 'bg-cyan-100 text-cyan-800' },
  bakery: { label: 'Bakery', emoji: '🍞', color: 'bg-amber-100 text-amber-800' },
  frozen: { label: 'Frozen', emoji: '🧊', color: 'bg-indigo-100 text-indigo-800' },
  pantry: { label: 'Pantry', emoji: '🥫', color: 'bg-orange-100 text-orange-800' },
  beverages: { label: 'Beverages', emoji: '🥤', color: 'bg-purple-100 text-purple-800' },
  snacks: { label: 'Snacks', emoji: '🍿', color: 'bg-yellow-100 text-yellow-800' },
  household: { label: 'Household', emoji: '🧹', color: 'bg-gray-100 text-gray-800' },
  'personal-care': { label: 'Personal Care', emoji: '🧴', color: 'bg-pink-100 text-pink-800' },
  baby: { label: 'Baby', emoji: '👶', color: 'bg-rose-100 text-rose-800' },
  pet: { label: 'Pet', emoji: '🐾', color: 'bg-teal-100 text-teal-800' },
  other: { label: 'Other', emoji: '📦', color: 'bg-slate-100 text-slate-800' },
};

// Voice Command Types
export type CommandType =
  | 'add'
  | 'remove'
  | 'clear'
  | 'check'
  | 'uncheck'
  | 'search'
  | 'list'
  | 'help'
  | 'undo'
  | 'unknown';

// Parsed Voice Command
export interface ParsedCommand {
  type: CommandType;
  items: ParsedItem[];
  rawText: string;
  confidence: number;
  filters?: SearchFilters;
}

// Parsed Item from voice input
export interface ParsedItem {
  name: string;
  quantity: number;
  unit: string;
  brand?: string;
  attributes?: string[];
}

// Search Filters for voice-activated search
export interface SearchFilters {
  query?: string;
  category?: ItemCategory;
  brand?: string;
  maxPrice?: number;
  minPrice?: number;
  organic?: boolean;
  attributes?: string[];
}

// Product from database
export interface Product {
  id: string;
  name: string;
  category: ItemCategory;
  keywords: string[];
  substitutes: string[];
  seasonal?: SeasonalInfo;
  avgPrice?: number;
  brands?: string[];
  units: string[];
  organic?: boolean;
}

// Seasonal information
export interface SeasonalInfo {
  peak: number[]; // months (1-12)
  available: number[]; // months (1-12)
}

// Suggestion types
export interface Suggestion {
  id: string;
  type: 'history' | 'seasonal' | 'substitute' | 'frequently-bought' | 'running-low';
  product: Product;
  reason: string;
  priority: number;
}

// Shopping History Entry
export interface HistoryEntry {
  itemName: string;
  category: ItemCategory;
  purchaseCount: number;
  lastPurchased: Date;
  avgQuantity: number;
  frequency: number; // days between purchases
}

// Voice Recognition State
export interface VoiceState {
  isListening: boolean;
  isProcessing: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  language: SupportedLanguage;
}

// Supported Languages
export type SupportedLanguage = 
  | 'en-US' 
  | 'en-GB' 
  | 'es-ES' 
  | 'fr-FR' 
  | 'de-DE' 
  | 'it-IT' 
  | 'pt-BR' 
  | 'hi-IN'
  | 'ja-JP'
  | 'zh-CN';

export const SUPPORTED_LANGUAGES: Record<SupportedLanguage, string> = {
  'en-US': 'English (US)',
  'en-GB': 'English (UK)',
  'es-ES': 'Español',
  'fr-FR': 'Français',
  'de-DE': 'Deutsch',
  'it-IT': 'Italiano',
  'pt-BR': 'Português',
  'hi-IN': 'हिंदी',
  'ja-JP': '日本語',
  'zh-CN': '中文',
};

// App Notification
export interface AppNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

// Action feedback for UI
export interface ActionFeedback {
  action: string;
  items: string[];
  timestamp: Date;
}
