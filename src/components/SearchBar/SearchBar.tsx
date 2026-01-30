import React, { useState, useCallback } from 'react';
import { Search, X, Mic, Filter, Plus } from 'lucide-react';
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition';
import { useShoppingContext } from '../../context/ShoppingContext';
import { searchProductsWithFilters } from '../../services/suggestionService';
import { parseVoiceCommand } from '../../services/nlpService';
import { Product, CATEGORY_INFO } from '../../types';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const { state: voiceState, startListening, stopListening, isSupported } = useVoiceRecognition();
  const { addItem, state: shoppingState } = useShoppingContext();

  // Handle search
  const handleSearch = useCallback(
    (searchQuery: string, priceFilter?: number) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setShowResults(false);
        return;
      }

      const searchResults = searchProductsWithFilters(searchQuery, priceFilter);
      setResults(searchResults);
      setShowResults(true);
    },
    []
  );

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    handleSearch(value, maxPrice);
  };

  // Handle voice search
  const handleVoiceSearch = () => {
    if (voiceState.isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Process voice transcript
  React.useEffect(() => {
    if (!voiceState.isListening && voiceState.transcript) {
      const command = parseVoiceCommand(voiceState.transcript, shoppingState.language);
      
      if (command.type === 'search' && command.filters?.query) {
        setQuery(command.filters.query);
        handleSearch(command.filters.query, command.filters.maxPrice);
        if (command.filters.maxPrice) {
          setMaxPrice(command.filters.maxPrice);
        }
      } else {
        setQuery(voiceState.transcript);
        handleSearch(voiceState.transcript);
      }
    }
  }, [voiceState.isListening, voiceState.transcript, shoppingState.language, handleSearch]);

  // Add item from results
  const handleAddItem = (product: Product) => {
    const defaultUnit = product.units?.[0] || 'piece';
    addItem(product.name, 1, defaultUnit);
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  // Clear search
  const handleClear = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div className="relative">
      {/* Search input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-gray-400" />
        </div>
        
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder="Search products or say 'Find organic apples under $5'"
          className="w-full pl-12 pr-24 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
        />

        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
          {query && (
            <button
              onClick={handleClear}
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              showFilters || maxPrice ? 'bg-primary-100 text-primary-600' : 'hover:bg-gray-100 text-gray-400'
            }`}
          >
            <Filter className="w-4 h-4" />
          </button>

          {isSupported && (
            <button
              onClick={handleVoiceSearch}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                voiceState.isListening
                  ? 'bg-red-100 text-red-600 animate-pulse'
                  : 'hover:bg-gray-100 text-gray-400'
              }`}
            >
              <Mic className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filters panel */}
      {showFilters && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 bg-white rounded-xl shadow-lg border border-gray-100 z-50">
          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Max Price</label>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">$</span>
                <input
                  type="number"
                  value={maxPrice || ''}
                  onChange={(e) => {
                    const value = e.target.value ? parseFloat(e.target.value) : undefined;
                    setMaxPrice(value);
                    if (query) {
                      handleSearch(query, value);
                    }
                  }}
                  placeholder="No limit"
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-400"
                />
                {maxPrice && (
                  <button
                    onClick={() => {
                      setMaxPrice(undefined);
                      if (query) {
                        handleSearch(query);
                      }
                    }}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Voice feedback */}
      {voiceState.isListening && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-red-50 rounded-xl border border-red-100">
          <p className="text-sm text-red-700 flex items-center gap-2">
            <Mic className="w-4 h-4 animate-pulse" />
            Listening... "{voiceState.interimTranscript || 'Say something like: Find organic milk under $5'}"
          </p>
        </div>
      )}

      {/* Search results */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg border border-gray-100 max-h-80 overflow-y-auto z-40">
          {results.map((product) => {
            const categoryInfo = CATEGORY_INFO[product.category];
            return (
              <button
                key={product.id}
                onClick={() => handleAddItem(product)}
                className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0"
              >
                <span className="text-lg">{categoryInfo.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 capitalize">{product.name}</p>
                  <p className="text-xs text-gray-500">
                    {categoryInfo.label}
                    {product.avgPrice && ` · ~$${product.avgPrice.toFixed(2)}`}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                  <Plus className="w-4 h-4 text-primary-600" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* No results */}
      {showResults && query && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 p-4 bg-white rounded-xl shadow-lg border border-gray-100 z-40">
          <p className="text-sm text-gray-500 text-center">
            No products found for "{query}"
          </p>
          <button
            onClick={() => {
              addItem(query, 1, 'piece');
              setQuery('');
              setShowResults(false);
            }}
            className="w-full mt-2 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          >
            Add "{query}" as custom item
          </button>
        </div>
      )}
    </div>
  );
}
