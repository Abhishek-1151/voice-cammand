import { Plus, TrendingUp, Leaf, RefreshCw, Sparkles } from 'lucide-react';
import { useShoppingContext } from '../../context/ShoppingContext';
import { Suggestion } from '../../types';

export function Suggestions() {
  const { state, addItem, refreshSuggestions } = useShoppingContext();
  const { suggestions } = state;

  if (suggestions.length === 0) {
    return null;
  }

  const getIcon = (type: Suggestion['type']) => {
    switch (type) {
      case 'running-low':
        return <TrendingUp className="w-4 h-4" />;
      case 'seasonal':
        return <Leaf className="w-4 h-4" />;
      case 'substitute':
        return <RefreshCw className="w-4 h-4" />;
      case 'frequently-bought':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: Suggestion['type']) => {
    switch (type) {
      case 'running-low':
        return 'bg-orange-100 text-orange-600';
      case 'seasonal':
        return 'bg-green-100 text-green-600';
      case 'substitute':
        return 'bg-blue-100 text-blue-600';
      case 'frequently-bought':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handleAddSuggestion = (suggestion: Suggestion) => {
    const product = suggestion.product;
    const defaultUnit = product.units?.[0] || 'piece';
    addItem(product.name, 1, defaultUnit);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary-500" />
          Smart Suggestions
        </h2>
        <button
          onClick={refreshSuggestions}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid gap-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all"
          >
            {/* Type icon */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getTypeColor(suggestion.type)}`}>
              {getIcon(suggestion.type)}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 capitalize">{suggestion.product.name}</p>
              <p className="text-xs text-gray-500 truncate">{suggestion.reason}</p>
            </div>

            {/* Add button */}
            <button
              onClick={() => handleAddSuggestion(suggestion)}
              className="w-8 h-8 rounded-full bg-primary-100 hover:bg-primary-200 flex items-center justify-center transition-colors"
            >
              <Plus className="w-4 h-4 text-primary-600" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
