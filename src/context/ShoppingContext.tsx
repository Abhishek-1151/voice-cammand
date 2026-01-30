import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { ShoppingItem, ItemCategory, ActionFeedback, AppNotification, Suggestion, SupportedLanguage } from '../types';
import { saveShoppingList, loadShoppingList, generateId } from '../services/storageService';
import { generateSuggestions, updateShoppingHistory } from '../services/suggestionService';
import { categorizeItem } from '../data/products';

// State shape
interface ShoppingState {
  items: ShoppingItem[];
  suggestions: Suggestion[];
  notifications: AppNotification[];
  lastAction: ActionFeedback | null;
  undoStack: ShoppingItem[][];
  isLoading: boolean;
  language: SupportedLanguage;
}

// Action types
type ShoppingAction =
  | { type: 'SET_ITEMS'; payload: ShoppingItem[] }
  | { type: 'ADD_ITEM'; payload: { name: string; quantity: number; unit: string; category?: ItemCategory } }
  | { type: 'ADD_ITEMS'; payload: Array<{ name: string; quantity: number; unit: string; category?: ItemCategory }> }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'REMOVE_ITEMS_BY_NAME'; payload: string[] }
  | { type: 'UPDATE_ITEM'; payload: { id: string; updates: Partial<ShoppingItem> } }
  | { type: 'CHECK_ITEM'; payload: string }
  | { type: 'UNCHECK_ITEM'; payload: string }
  | { type: 'CHECK_ITEMS_BY_NAME'; payload: string[] }
  | { type: 'UNCHECK_ITEMS_BY_NAME'; payload: string[] }
  | { type: 'CLEAR_LIST' }
  | { type: 'CLEAR_CHECKED' }
  | { type: 'UNDO' }
  | { type: 'SET_SUGGESTIONS'; payload: Suggestion[] }
  | { type: 'ADD_NOTIFICATION'; payload: AppNotification }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_LANGUAGE'; payload: SupportedLanguage };

// Initial state
const initialState: ShoppingState = {
  items: [],
  suggestions: [],
  notifications: [],
  lastAction: null,
  undoStack: [],
  isLoading: true,
  language: 'en-US',
};

// Reducer
function shoppingReducer(state: ShoppingState, action: ShoppingAction): ShoppingState {
  switch (action.type) {
    case 'SET_ITEMS':
      return {
        ...state,
        items: action.payload,
        isLoading: false,
      };

    case 'ADD_ITEM': {
      const { name, quantity, unit, category } = action.payload;
      
      // Check if item already exists
      const existingIndex = state.items.findIndex(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      );

      let newItems: ShoppingItem[];
      
      if (existingIndex >= 0) {
        // Update quantity of existing item
        newItems = state.items.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        const newItem: ShoppingItem = {
          id: generateId(),
          name: name.toLowerCase(),
          quantity,
          unit,
          category: category || categorizeItem(name),
          checked: false,
          addedAt: new Date(),
        };
        newItems = [...state.items, newItem];
      }

      return {
        ...state,
        items: newItems,
        undoStack: [...state.undoStack, state.items].slice(-10), // Keep last 10 states
        lastAction: {
          action: existingIndex >= 0 ? 'updated' : 'added',
          items: [name],
          timestamp: new Date(),
        },
      };
    }

    case 'ADD_ITEMS': {
      let newItems = [...state.items];
      const addedItemNames: string[] = [];

      for (const itemData of action.payload) {
        const { name, quantity, unit, category } = itemData;
        const existingIndex = newItems.findIndex(
          (item) => item.name.toLowerCase() === name.toLowerCase()
        );

        if (existingIndex >= 0) {
          newItems = newItems.map((item, index) =>
            index === existingIndex
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          const newItem: ShoppingItem = {
            id: generateId(),
            name: name.toLowerCase(),
            quantity,
            unit,
            category: category || categorizeItem(name),
            checked: false,
            addedAt: new Date(),
          };
          newItems = [...newItems, newItem];
        }
        addedItemNames.push(name);
      }

      return {
        ...state,
        items: newItems,
        undoStack: [...state.undoStack, state.items].slice(-10),
        lastAction: {
          action: 'added',
          items: addedItemNames,
          timestamp: new Date(),
        },
      };
    }

    case 'REMOVE_ITEM': {
      const itemToRemove = state.items.find((item) => item.id === action.payload);
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
        undoStack: [...state.undoStack, state.items].slice(-10),
        lastAction: {
          action: 'removed',
          items: itemToRemove ? [itemToRemove.name] : [],
          timestamp: new Date(),
        },
      };
    }

    case 'REMOVE_ITEMS_BY_NAME': {
      const namesToRemove = new Set(action.payload.map((n) => n.toLowerCase()));
      return {
        ...state,
        items: state.items.filter((item) => !namesToRemove.has(item.name.toLowerCase())),
        undoStack: [...state.undoStack, state.items].slice(-10),
        lastAction: {
          action: 'removed',
          items: action.payload,
          timestamp: new Date(),
        },
      };
    }

    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates }
            : item
        ),
        undoStack: [...state.undoStack, state.items].slice(-10),
      };

    case 'CHECK_ITEM': {
      const itemToCheck = state.items.find((item) => item.id === action.payload);
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload ? { ...item, checked: true } : item
        ),
        lastAction: {
          action: 'checked',
          items: itemToCheck ? [itemToCheck.name] : [],
          timestamp: new Date(),
        },
      };
    }

    case 'UNCHECK_ITEM': {
      const itemToUncheck = state.items.find((item) => item.id === action.payload);
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload ? { ...item, checked: false } : item
        ),
        lastAction: {
          action: 'unchecked',
          items: itemToUncheck ? [itemToUncheck.name] : [],
          timestamp: new Date(),
        },
      };
    }

    case 'CHECK_ITEMS_BY_NAME': {
      const namesToCheck = new Set(action.payload.map((n) => n.toLowerCase()));
      return {
        ...state,
        items: state.items.map((item) =>
          namesToCheck.has(item.name.toLowerCase()) ? { ...item, checked: true } : item
        ),
        lastAction: {
          action: 'checked',
          items: action.payload,
          timestamp: new Date(),
        },
      };
    }

    case 'UNCHECK_ITEMS_BY_NAME': {
      const namesToUncheck = new Set(action.payload.map((n) => n.toLowerCase()));
      return {
        ...state,
        items: state.items.map((item) =>
          namesToUncheck.has(item.name.toLowerCase()) ? { ...item, checked: false } : item
        ),
        lastAction: {
          action: 'unchecked',
          items: action.payload,
          timestamp: new Date(),
        },
      };
    }

    case 'CLEAR_LIST':
      return {
        ...state,
        items: [],
        undoStack: [...state.undoStack, state.items].slice(-10),
        lastAction: {
          action: 'cleared',
          items: [],
          timestamp: new Date(),
        },
      };

    case 'CLEAR_CHECKED': {
      const checkedItems = state.items.filter((item) => item.checked);
      // Update history for checked items
      updateShoppingHistory(checkedItems);
      
      return {
        ...state,
        items: state.items.filter((item) => !item.checked),
        undoStack: [...state.undoStack, state.items].slice(-10),
        lastAction: {
          action: 'cleared checked',
          items: checkedItems.map((i) => i.name),
          timestamp: new Date(),
        },
      };
    }

    case 'UNDO': {
      if (state.undoStack.length === 0) return state;
      const previousItems = state.undoStack[state.undoStack.length - 1];
      return {
        ...state,
        items: previousItems,
        undoStack: state.undoStack.slice(0, -1),
        lastAction: {
          action: 'undone',
          items: [],
          timestamp: new Date(),
        },
      };
    }

    case 'SET_SUGGESTIONS':
      return {
        ...state,
        suggestions: action.payload,
      };

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };

    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_LANGUAGE':
      return {
        ...state,
        language: action.payload,
      };

    default:
      return state;
  }
}

// Context type
interface ShoppingContextType {
  state: ShoppingState;
  addItem: (name: string, quantity?: number, unit?: string) => void;
  addItems: (items: Array<{ name: string; quantity: number; unit: string }>) => void;
  removeItem: (id: string) => void;
  removeItemsByName: (names: string[]) => void;
  updateItem: (id: string, updates: Partial<ShoppingItem>) => void;
  checkItem: (id: string) => void;
  uncheckItem: (id: string) => void;
  checkItemsByName: (names: string[]) => void;
  uncheckItemsByName: (names: string[]) => void;
  clearList: () => void;
  clearChecked: () => void;
  undo: () => void;
  addNotification: (notification: Omit<AppNotification, 'id'>) => void;
  removeNotification: (id: string) => void;
  refreshSuggestions: () => void;
  setLanguage: (language: SupportedLanguage) => void;
}

// Create context
const ShoppingContext = createContext<ShoppingContextType | undefined>(undefined);

// Provider component
export function ShoppingProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(shoppingReducer, initialState);

  // Load items from storage on mount
  useEffect(() => {
    const savedItems = loadShoppingList();
    dispatch({ type: 'SET_ITEMS', payload: savedItems });
  }, []);

  // Save items to storage whenever they change
  useEffect(() => {
    if (!state.isLoading) {
      saveShoppingList(state.items);
    }
  }, [state.items, state.isLoading]);

  // Refresh suggestions when items change
  useEffect(() => {
    if (!state.isLoading) {
      const suggestions = generateSuggestions(state.items);
      dispatch({ type: 'SET_SUGGESTIONS', payload: suggestions });
    }
  }, [state.items, state.isLoading]);

  // Action creators
  const addItem = useCallback((name: string, quantity: number = 1, unit: string = 'piece') => {
    dispatch({ type: 'ADD_ITEM', payload: { name, quantity, unit } });
  }, []);

  const addItems = useCallback((items: Array<{ name: string; quantity: number; unit: string }>) => {
    dispatch({ type: 'ADD_ITEMS', payload: items });
  }, []);

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const removeItemsByName = useCallback((names: string[]) => {
    dispatch({ type: 'REMOVE_ITEMS_BY_NAME', payload: names });
  }, []);

  const updateItem = useCallback((id: string, updates: Partial<ShoppingItem>) => {
    dispatch({ type: 'UPDATE_ITEM', payload: { id, updates } });
  }, []);

  const checkItem = useCallback((id: string) => {
    dispatch({ type: 'CHECK_ITEM', payload: id });
  }, []);

  const uncheckItem = useCallback((id: string) => {
    dispatch({ type: 'UNCHECK_ITEM', payload: id });
  }, []);

  const checkItemsByName = useCallback((names: string[]) => {
    dispatch({ type: 'CHECK_ITEMS_BY_NAME', payload: names });
  }, []);

  const uncheckItemsByName = useCallback((names: string[]) => {
    dispatch({ type: 'UNCHECK_ITEMS_BY_NAME', payload: names });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: 'CLEAR_LIST' });
  }, []);

  const clearChecked = useCallback(() => {
    dispatch({ type: 'CLEAR_CHECKED' });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const addNotification = useCallback((notification: Omit<AppNotification, 'id'>) => {
    const id = generateId();
    dispatch({ type: 'ADD_NOTIFICATION', payload: { ...notification, id } });

    // Auto-remove after duration
    if (notification.duration !== 0) {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
      }, notification.duration || 3000);
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
  }, []);

  const refreshSuggestions = useCallback(() => {
    const suggestions = generateSuggestions(state.items);
    dispatch({ type: 'SET_SUGGESTIONS', payload: suggestions });
  }, [state.items]);

  const setLanguage = useCallback((language: SupportedLanguage) => {
    dispatch({ type: 'SET_LANGUAGE', payload: language });
  }, []);

  const value: ShoppingContextType = {
    state,
    addItem,
    addItems,
    removeItem,
    removeItemsByName,
    updateItem,
    checkItem,
    uncheckItem,
    checkItemsByName,
    uncheckItemsByName,
    clearList,
    clearChecked,
    undo,
    addNotification,
    removeNotification,
    refreshSuggestions,
    setLanguage,
  };

  return (
    <ShoppingContext.Provider value={value}>
      {children}
    </ShoppingContext.Provider>
  );
}

// Custom hook to use shopping context
export function useShoppingContext(): ShoppingContextType {
  const context = useContext(ShoppingContext);
  if (context === undefined) {
    throw new Error('useShoppingContext must be used within a ShoppingProvider');
  }
  return context;
}
