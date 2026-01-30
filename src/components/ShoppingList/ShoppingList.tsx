import { useMemo } from 'react';
import { Check, Trash2, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useShoppingContext } from '../../context/ShoppingContext';
import { CATEGORY_INFO, ItemCategory } from '../../types';

export function ShoppingList() {
  const { state, checkItem, uncheckItem, removeItem, updateItem, clearChecked } = useShoppingContext();
  const { items } = state;

  // Group items by category
  const groupedItems = useMemo(() => {
    const groups: Record<ItemCategory, typeof items> = {} as Record<ItemCategory, typeof items>;
    
    for (const item of items) {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    }

    // Sort categories by number of items (most items first)
    const sortedCategories = Object.keys(groups).sort(
      (a, b) => groups[b as ItemCategory].length - groups[a as ItemCategory].length
    ) as ItemCategory[];

    return { groups, sortedCategories };
  }, [items]);

  const checkedCount = items.filter((item) => item.checked).length;
  const totalCount = items.length;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <ShoppingCart className="w-10 h-10 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-700 mb-2">Your list is empty</h3>
        <p className="text-sm text-gray-500 max-w-xs">
          Start adding items using voice commands or the suggestions below
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with progress */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Shopping List</h2>
          <p className="text-sm text-gray-500">
            {checkedCount} of {totalCount} items checked
          </p>
        </div>
        {checkedCount > 0 && (
          <button
            onClick={clearChecked}
            className="text-sm px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            Clear checked
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary-500 transition-all duration-300"
          style={{ width: `${totalCount > 0 ? (checkedCount / totalCount) * 100 : 0}%` }}
        />
      </div>

      {/* Items grouped by category */}
      <div className="space-y-6">
        {groupedItems.sortedCategories.map((category) => {
          const categoryItems = groupedItems.groups[category];
          const categoryInfo = CATEGORY_INFO[category];

          return (
            <div key={category} className="space-y-2">
              {/* Category header */}
              <div className="flex items-center gap-2 sticky top-0 bg-gray-50 py-2 z-10">
                <span className="text-lg">{categoryInfo.emoji}</span>
                <h3 className="text-sm font-medium text-gray-600">{categoryInfo.label}</h3>
                <span className="text-xs text-gray-400">({categoryItems.length})</span>
              </div>

              {/* Items */}
              <div className="space-y-2">
                {categoryItems.map((item) => (
                  <div
                    key={item.id}
                    className={`
                      flex items-center gap-3 p-3 bg-white rounded-xl border transition-all duration-200
                      ${
                        item.checked
                          ? 'border-gray-200 bg-gray-50'
                          : 'border-gray-100 hover:border-primary-200 hover:shadow-sm'
                      }
                    `}
                  >
                    {/* Checkbox */}
                    <button
                      onClick={() => (item.checked ? uncheckItem(item.id) : checkItem(item.id))}
                      className={`
                        w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                        ${
                          item.checked
                            ? 'bg-primary-500 border-primary-500'
                            : 'border-gray-300 hover:border-primary-400'
                        }
                      `}
                    >
                      {item.checked && <Check className="w-4 h-4 text-white" />}
                    </button>

                    {/* Item details */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`
                          font-medium capitalize truncate
                          ${item.checked ? 'text-gray-400 line-through' : 'text-gray-800'}
                        `}
                      >
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-400">
                        {item.quantity} {item.unit}
                        {item.brand && ` · ${item.brand}`}
                      </p>
                    </div>

                    {/* Quantity controls */}
                    {!item.checked && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            updateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })
                          }
                          className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-3 h-3 text-gray-600" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-gray-700">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateItem(item.id, { quantity: item.quantity + 1 })}
                          className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-3 h-3 text-gray-600" />
                        </button>
                      </div>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={() => removeItem(item.id)}
                      className="w-8 h-8 rounded-full hover:bg-red-50 flex items-center justify-center transition-colors group"
                    >
                      <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
