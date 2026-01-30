import { Undo2, Trash2, HelpCircle } from 'lucide-react';
import { useShoppingContext } from '../../context/ShoppingContext';

export function ActionBar() {
  const { state, undo, clearList, addNotification } = useShoppingContext();
  const canUndo = state.undoStack.length > 0;
  const hasItems = state.items.length > 0;

  const showHelp = () => {
    addNotification({
      type: 'info',
      message: 'Voice commands: "Add [item]", "Remove [item]", "Check [item]", "Clear list", "Undo"',
      duration: 5000,
    });
  };

  return (
    <div className="flex items-center justify-center gap-2">
      <button
        onClick={undo}
        disabled={!canUndo}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all
          ${
            canUndo
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              : 'bg-gray-50 text-gray-300 cursor-not-allowed'
          }
        `}
      >
        <Undo2 className="w-4 h-4" />
        Undo
      </button>

      <button
        onClick={clearList}
        disabled={!hasItems}
        className={`
          flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all
          ${
            hasItems
              ? 'bg-red-50 text-red-600 hover:bg-red-100'
              : 'bg-gray-50 text-gray-300 cursor-not-allowed'
          }
        `}
      >
        <Trash2 className="w-4 h-4" />
        Clear All
      </button>

      <button
        onClick={showHelp}
        className="flex items-center gap-2 px-4 py-2 rounded-full text-sm bg-primary-50 text-primary-600 hover:bg-primary-100 transition-all"
      >
        <HelpCircle className="w-4 h-4" />
        Help
      </button>
    </div>
  );
}
