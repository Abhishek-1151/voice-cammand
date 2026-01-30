import { ShoppingCart, Mic } from 'lucide-react';
import { ShoppingProvider, useShoppingContext } from './context/ShoppingContext';
import { VoiceInput } from './components/VoiceInput';
import { ShoppingList } from './components/ShoppingList';
import { Suggestions } from './components/Suggestions';
import { SearchBar } from './components/SearchBar';
import { Notifications, LoadingSpinner, ActionBar } from './components/UI';

function AppContent() {
  const { state } = useShoppingContext();

  if (state.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner message="Loading your shopping list..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notifications */}
      <Notifications />

      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">Voice Shopping</h1>
                <p className="text-xs text-gray-500">Speak to add items</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Mic className="w-4 h-4" />
              <span>Voice enabled</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-2xl mx-auto px-4 py-6 pb-32">
        {/* Search bar */}
        <section className="mb-6">
          <SearchBar />
        </section>

        {/* Voice input section */}
        <section className="mb-8 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <VoiceInput />
        </section>

        {/* Action bar */}
        <section className="mb-6">
          <ActionBar />
        </section>

        {/* Shopping list */}
        <section className="mb-8 p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <ShoppingList />
        </section>

        {/* Smart suggestions */}
        <section className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
          <Suggestions />
        </section>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 safe-area-bottom">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <p className="text-center text-xs text-gray-400">
            Tap the microphone or type to add items to your list
          </p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ShoppingProvider>
      <AppContent />
    </ShoppingProvider>
  );
}

export default App;
