import { ShoppingItem, HistoryEntry } from '../types';

const STORAGE_KEY_LIST = 'shopping_list';
const STORAGE_KEY_HISTORY = 'shopping_history';

/**
 * Save shopping list to local storage
 */
export function saveShoppingList(items: ShoppingItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_LIST, JSON.stringify(items));
  } catch (error) {
    console.error('Error saving shopping list:', error);
  }
}

/**
 * Load shopping list from local storage
 */
export function loadShoppingList(): ShoppingItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_LIST);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((item: ShoppingItem) => ({
        ...item,
        addedAt: new Date(item.addedAt),
      }));
    }
  } catch (error) {
    console.error('Error loading shopping list:', error);
  }
  return [];
}

/**
 * Clear shopping list from local storage
 */
export function clearStoredShoppingList(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_LIST);
  } catch (error) {
    console.error('Error clearing shopping list:', error);
  }
}

/**
 * Save shopping history to local storage
 */
export function saveShoppingHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving shopping history:', error);
  }
}

/**
 * Load shopping history from local storage
 */
export function loadShoppingHistory(): HistoryEntry[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((entry: HistoryEntry) => ({
        ...entry,
        lastPurchased: new Date(entry.lastPurchased),
      }));
    }
  } catch (error) {
    console.error('Error loading shopping history:', error);
  }
  return [];
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
