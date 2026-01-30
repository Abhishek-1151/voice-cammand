import { Suggestion, HistoryEntry, ShoppingItem, Product } from '../types';
import { PRODUCTS_DATABASE, getSeasonalProducts, getSubstitutes, findProduct } from '../data/products';

const STORAGE_KEY_HISTORY = 'shopping_history';

/**
 * Get shopping history from local storage
 */
export function getShoppingHistory(): HistoryEntry[] {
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
    console.error('Error reading shopping history:', error);
  }
  return [];
}

/**
 * Update shopping history when items are purchased
 */
export function updateShoppingHistory(items: ShoppingItem[]): void {
  try {
    const history = getShoppingHistory();
    const now = new Date();

    for (const item of items) {
      const existingIndex = history.findIndex(
        (h) => h.itemName.toLowerCase() === item.name.toLowerCase()
      );

      if (existingIndex >= 0) {
        const existing = history[existingIndex];
        const daysSinceLastPurchase = Math.floor(
          (now.getTime() - new Date(existing.lastPurchased).getTime()) / (1000 * 60 * 60 * 24)
        );
        
        // Update frequency as rolling average
        const newFrequency = existing.purchaseCount > 0
          ? (existing.frequency * existing.purchaseCount + daysSinceLastPurchase) / (existing.purchaseCount + 1)
          : daysSinceLastPurchase;

        history[existingIndex] = {
          ...existing,
          purchaseCount: existing.purchaseCount + 1,
          lastPurchased: now,
          avgQuantity: (existing.avgQuantity * existing.purchaseCount + item.quantity) / (existing.purchaseCount + 1),
          frequency: newFrequency,
        };
      } else {
        history.push({
          itemName: item.name,
          category: item.category,
          purchaseCount: 1,
          lastPurchased: now,
          avgQuantity: item.quantity,
          frequency: 14, // Default to 2 weeks
        });
      }
    }

    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
  } catch (error) {
    console.error('Error updating shopping history:', error);
  }
}

/**
 * Get popular/essential items for new users
 */
function getDefaultSuggestions(currentItemNames: Set<string>): Suggestion[] {
  const essentialItems = [
    { id: 'milk', reason: 'A kitchen essential' },
    { id: 'bread', reason: 'Perfect for breakfast' },
    { id: 'eggs', reason: 'Versatile protein source' },
    { id: 'banana', reason: 'Healthy snack option' },
    { id: 'chicken', reason: 'Popular protein choice' },
    { id: 'rice', reason: 'Staple grain' },
    { id: 'apple', reason: 'Fresh fruit for snacking' },
    { id: 'butter', reason: 'Cooking essential' },
  ];

  const suggestions: Suggestion[] = [];

  for (const item of essentialItems) {
    const product = PRODUCTS_DATABASE.find(p => p.id === item.id);
    if (product && !currentItemNames.has(product.name.toLowerCase())) {
      suggestions.push({
        id: `default-${product.id}`,
        type: 'frequently-bought',
        product,
        reason: item.reason,
        priority: 20,
      });
    }
  }

  return suggestions;
}

/**
 * Generate smart suggestions based on various factors
 */
export function generateSuggestions(
  currentList: ShoppingItem[],
  maxSuggestions: number = 5
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const currentItemNames = new Set(currentList.map((item) => item.name.toLowerCase()));
  const history = getShoppingHistory();
  const currentMonth = new Date().getMonth() + 1;

  // 1. Running low suggestions (based on purchase frequency)
  const runningLowSuggestions = getRunningLowSuggestions(history, currentItemNames);
  suggestions.push(...runningLowSuggestions);

  // 2. Frequently bought together suggestions
  const frequentlyBoughtSuggestions = getFrequentlyBoughtSuggestions(history, currentItemNames);
  suggestions.push(...frequentlyBoughtSuggestions);

  // 3. Seasonal recommendations
  const seasonalSuggestions = getSeasonalSuggestions(currentMonth, currentItemNames);
  suggestions.push(...seasonalSuggestions);

  // 4. Substitutes for items on the list
  const substituteSuggestions = getSubstituteSuggestions(currentList);
  suggestions.push(...substituteSuggestions);

  // 5. If we don't have enough suggestions, add default popular items
  if (suggestions.length < maxSuggestions) {
    const defaultSuggestions = getDefaultSuggestions(currentItemNames);
    suggestions.push(...defaultSuggestions);
  }

  // Sort by priority and deduplicate
  const uniqueSuggestions = deduplicateSuggestions(suggestions);
  uniqueSuggestions.sort((a, b) => b.priority - a.priority);

  return uniqueSuggestions.slice(0, maxSuggestions);
}

/**
 * Get suggestions for items user might be running low on
 */
function getRunningLowSuggestions(
  history: HistoryEntry[],
  currentItemNames: Set<string>
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const now = new Date();

  for (const entry of history) {
    if (currentItemNames.has(entry.itemName.toLowerCase())) continue;
    if (entry.purchaseCount < 2) continue; // Need some history

    const daysSinceLastPurchase = Math.floor(
      (now.getTime() - new Date(entry.lastPurchased).getTime()) / (1000 * 60 * 60 * 24)
    );

    // If it's been longer than the usual frequency, suggest it
    if (daysSinceLastPurchase >= entry.frequency * 0.8) {
      const product = findProduct(entry.itemName);
      if (product) {
        const daysOverdue = Math.max(0, daysSinceLastPurchase - entry.frequency);
        suggestions.push({
          id: `running-low-${product.id}`,
          type: 'running-low',
          product,
          reason: daysOverdue > 0
            ? `You usually buy this every ${Math.round(entry.frequency)} days. It's been ${daysSinceLastPurchase} days.`
            : `Based on your shopping habits, you might need ${entry.itemName} soon.`,
          priority: Math.min(100, 50 + daysOverdue * 2),
        });
      }
    }
  }

  return suggestions;
}

/**
 * Get suggestions for items frequently bought with current list items
 */
function getFrequentlyBoughtSuggestions(
  history: HistoryEntry[],
  currentItemNames: Set<string>
): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Common item pairings (could be learned from history in a more sophisticated system)
  const commonPairings: Record<string, string[]> = {
    bread: ['butter', 'eggs', 'milk'],
    pasta: ['tomato', 'garlic', 'olive oil', 'parmesan'],
    chips: ['soda', 'dip'],
    coffee: ['milk', 'cream', 'sugar'],
    cereal: ['milk', 'banana'],
    burger: ['buns', 'lettuce', 'tomato', 'cheese'],
    taco: ['cheese', 'lettuce', 'tomato', 'sour cream'],
    salad: ['dressing', 'croutons', 'tomato', 'cucumber'],
    steak: ['potato', 'butter', 'garlic'],
    chicken: ['rice', 'broccoli', 'garlic'],
    eggs: ['bacon', 'bread', 'butter'],
    pancake: ['syrup', 'butter', 'eggs'],
    pizza: ['soda', 'garlic bread'],
  };

  for (const itemName of currentItemNames) {
    const pairings = commonPairings[itemName];
    if (pairings) {
      for (const pairedItem of pairings) {
        if (currentItemNames.has(pairedItem)) continue;
        
        const product = findProduct(pairedItem);
        if (product) {
          const historyEntry = history.find(
            (h) => h.itemName.toLowerCase() === pairedItem.toLowerCase()
          );
          
          suggestions.push({
            id: `frequently-bought-${product.id}-${itemName}`,
            type: 'frequently-bought',
            product,
            reason: `Often bought with ${itemName}`,
            priority: historyEntry ? 40 + Math.min(20, historyEntry.purchaseCount * 2) : 30,
          });
        }
      }
    }
  }

  return suggestions;
}

/**
 * Get seasonal product suggestions
 */
function getSeasonalSuggestions(
  currentMonth: number,
  currentItemNames: Set<string>
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const seasonalProducts = getSeasonalProducts(currentMonth);

  const seasonNames: Record<number, string> = {
    1: 'winter', 2: 'winter', 3: 'spring',
    4: 'spring', 5: 'spring', 6: 'summer',
    7: 'summer', 8: 'summer', 9: 'fall',
    10: 'fall', 11: 'fall', 12: 'winter',
  };

  for (const product of seasonalProducts) {
    if (currentItemNames.has(product.name)) continue;

    suggestions.push({
      id: `seasonal-${product.id}`,
      type: 'seasonal',
      product,
      reason: `${product.name} is in season this ${seasonNames[currentMonth]}!`,
      priority: 35,
    });
  }

  return suggestions;
}

/**
 * Get substitute suggestions for items on the list
 */
function getSubstituteSuggestions(currentList: ShoppingItem[]): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const currentItemNames = new Set(currentList.map((item) => item.name.toLowerCase()));

  // Suggest healthier or alternative options
  const alternatives: Record<string, { substitute: string; reason: string }> = {
    milk: { substitute: 'oat milk', reason: 'Try oat milk as a dairy-free alternative' },
    'white bread': { substitute: 'whole wheat bread', reason: 'Whole wheat bread is a healthier option' },
    soda: { substitute: 'sparkling water', reason: 'Sparkling water is a healthier alternative' },
    chips: { substitute: 'veggie chips', reason: 'Veggie chips are a healthier snack option' },
    'ice cream': { substitute: 'frozen yogurt', reason: 'Frozen yogurt has less fat' },
    butter: { substitute: 'olive oil', reason: 'Olive oil is a heart-healthy alternative for cooking' },
    'ground beef': { substitute: 'ground turkey', reason: 'Ground turkey is a leaner protein option' },
    'white rice': { substitute: 'brown rice', reason: 'Brown rice has more fiber and nutrients' },
  };

  for (const item of currentList) {
    const alt = alternatives[item.name.toLowerCase()];
    if (alt && !currentItemNames.has(alt.substitute.toLowerCase())) {
      const product = findProduct(alt.substitute);
      if (product) {
        suggestions.push({
          id: `substitute-${product.id}-${item.name}`,
          type: 'substitute',
          product,
          reason: alt.reason,
          priority: 25,
        });
      }
    }
  }

  return suggestions;
}

/**
 * Remove duplicate suggestions
 */
function deduplicateSuggestions(suggestions: Suggestion[]): Suggestion[] {
  const seen = new Set<string>();
  return suggestions.filter((suggestion) => {
    const key = suggestion.product.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Get product substitutes with reasons
 */
export function getProductSubstitutes(productName: string): Array<{ product: Product; reason: string }> {
  const substitutes = getSubstitutes(productName);
  const originalProduct = findProduct(productName);

  return substitutes.map((product) => {
    let reason = `Alternative to ${productName}`;
    
    // Generate more specific reasons
    if (originalProduct) {
      if (product.category !== originalProduct.category) {
        reason = `A different option if ${productName} is unavailable`;
      } else if (product.avgPrice && originalProduct.avgPrice && product.avgPrice < originalProduct.avgPrice) {
        reason = `More affordable alternative to ${productName}`;
      } else {
        reason = `Similar to ${productName}`;
      }
    }

    return { product, reason };
  });
}

/**
 * Search products with filters
 */
export function searchProductsWithFilters(
  query: string,
  maxPrice?: number,
  organic?: boolean,
  attributes?: string[]
): Product[] {
  const normalizedQuery = query.toLowerCase().trim();
  
  return PRODUCTS_DATABASE.filter((product) => {
    // Match query
    const matchesQuery =
      product.name.includes(normalizedQuery) ||
      product.keywords.some((keyword) => 
        keyword.includes(normalizedQuery) || normalizedQuery.includes(keyword)
      );

    if (!matchesQuery) return false;

    // Filter by price
    if (maxPrice !== undefined && product.avgPrice !== undefined) {
      if (product.avgPrice > maxPrice) return false;
    }

    // Filter by organic
    if (organic !== undefined && product.organic !== organic) {
      // For products without organic flag, don't filter them out
      // unless they explicitly have organic: false
      if (product.organic === false) return false;
    }

    // Filter by attributes (if product has matching keywords)
    if (attributes && attributes.length > 0) {
      const hasAttribute = attributes.some((attr) =>
        product.keywords.some((keyword) => keyword.includes(attr))
      );
      if (!hasAttribute) {
        // Don't strictly filter, just don't boost
      }
    }

    return true;
  });
}
