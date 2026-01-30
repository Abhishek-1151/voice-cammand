import { useEffect, useCallback, useState } from 'react';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { useShoppingContext } from '../../context/ShoppingContext';
import { parseVoiceCommand, generateCommandResponse } from '../../services/nlpService';
import { SupportedLanguage, SUPPORTED_LANGUAGES } from '../../types';

export function VoiceInput() {
  const { state, startListening, stopListening, setLanguage, isSupported, resetTranscript } =
    useVoiceRecognition();
  const { speak, isSpeaking, isSupported: speechSupported } = useSpeechSynthesis();
  const {
    state: shoppingState,
    addItems,
    removeItemsByName,
    checkItemsByName,
    uncheckItemsByName,
    clearList,
    undo,
    addNotification,
    setLanguage: setAppLanguage,
  } = useShoppingContext();

  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [lastProcessedTranscript, setLastProcessedTranscript] = useState('');

  // Process voice command when transcript is finalized
  const processCommand = useCallback(
    (transcript: string) => {
      if (!transcript || transcript === lastProcessedTranscript) return;

      setLastProcessedTranscript(transcript);
      const command = parseVoiceCommand(transcript, shoppingState.language);
      const response = generateCommandResponse(command);

      // Execute command based on type
      switch (command.type) {
        case 'add':
          if (command.items.length > 0) {
            addItems(
              command.items.map((item) => ({
                name: item.name,
                quantity: item.quantity,
                unit: item.unit,
              }))
            );
            addNotification({
              type: 'success',
              message: response,
            });
          }
          break;

        case 'remove':
          if (command.items.length > 0) {
            removeItemsByName(command.items.map((item) => item.name));
            addNotification({
              type: 'success',
              message: response,
            });
          }
          break;

        case 'check':
          if (command.items.length > 0) {
            checkItemsByName(command.items.map((item) => item.name));
            addNotification({
              type: 'success',
              message: response,
            });
          }
          break;

        case 'uncheck':
          if (command.items.length > 0) {
            uncheckItemsByName(command.items.map((item) => item.name));
            addNotification({
              type: 'success',
              message: response,
            });
          }
          break;

        case 'clear':
          clearList();
          addNotification({
            type: 'info',
            message: response,
          });
          break;

        case 'undo':
          undo();
          addNotification({
            type: 'info',
            message: response,
          });
          break;

        case 'help':
          addNotification({
            type: 'info',
            message: response,
            duration: 5000,
          });
          break;

        case 'list':
          const itemCount = shoppingState.items.length;
          addNotification({
            type: 'info',
            message: itemCount > 0
              ? `You have ${itemCount} item${itemCount > 1 ? 's' : ''} on your list.`
              : 'Your shopping list is empty.',
          });
          break;

        default:
          console.log('Unknown command type:', command.items);
          // if (command.items.length > 0) {
          //   // Default to add if we parsed items
          //   addItems(
          //     command.items.map((item) => ({
          //       name: item.name,
          //       quantity: item.quantity,
          //       unit: item.unit,
          //     }))
          //   );
            addNotification({
              type: 'info',
              message: `No valid command recognized. ${response}`,
            });
          // } else {
          //   addNotification({
          //     type: 'warning',
          //     message: response,
          //   });
          // }
      }

      // Speak the response
      if (speechSupported) {
        speak(response);
      }

      // Reset transcript after processing
      resetTranscript();
    },
    [
      lastProcessedTranscript,
      shoppingState.language,
      shoppingState.items.length,
      addItems,
      removeItemsByName,
      checkItemsByName,
      uncheckItemsByName,
      clearList,
      undo,
      addNotification,
      speak,
      speechSupported,
      resetTranscript,
    ]
  );

  // Process command when listening stops and we have a transcript
  useEffect(() => {
    if (!state.isListening && state.transcript && !state.isProcessing) {
      processCommand(state.transcript.trim());
    }
  }, [state.isListening, state.transcript, state.isProcessing, processCommand]);

  const handleToggleListening = () => {
    if (state.isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleLanguageChange = (lang: SupportedLanguage) => {
    setLanguage(lang);
    setAppLanguage(lang);
    setShowLanguageSelector(false);
    addNotification({
      type: 'info',
      message: `Language changed to ${SUPPORTED_LANGUAGES[lang]}`,
    });
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 text-center">
        <p className="text-yellow-800 text-sm">
          Voice recognition is not supported in your browser. Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Main Voice Button */}
      <div className="flex flex-col items-center gap-4">
        <button
          onClick={handleToggleListening}
          disabled={state.isProcessing}
          className={`
            relative w-24 h-24 rounded-full transition-all duration-300 
            flex items-center justify-center shadow-lg
            ${
              state.isListening
                ? 'bg-red-500 hover:bg-red-600 animate-pulse-ring'
                : 'bg-primary-500 hover:bg-primary-600'
            }
            ${state.isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            focus:outline-none focus:ring-4 focus:ring-primary-200
          `}
          aria-label={state.isListening ? 'Stop listening' : 'Start listening'}
        >
          {state.isProcessing ? (
            <Loader2 className="w-10 h-10 text-white animate-spin" />
          ) : state.isListening ? (
            <MicOff className="w-10 h-10 text-white" />
          ) : (
            <Mic className="w-10 h-10 text-white" />
          )}
          
          {/* Pulse rings when listening */}
          {state.isListening && (
            <>
              <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-25" />
              <span className="absolute inset-[-8px] rounded-full border-4 border-red-300 animate-pulse opacity-50" />
            </>
          )}
        </button>

        {/* Status text */}
        <div className="text-center">
          <p className="text-sm font-medium text-gray-700">
            {state.isListening
              ? 'Listening...'
              : state.isProcessing
              ? 'Processing...'
              : 'Tap to speak'}
          </p>
          {isSpeaking && (
            <div className="flex items-center justify-center gap-1 text-xs text-primary-600 mt-1">
              <Volume2 className="w-3 h-3" />
              <span>Speaking...</span>
            </div>
          )}
        </div>

        {/* Transcript display */}
        {(state.transcript || state.interimTranscript) && (
          <div className="w-full max-w-md bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">I heard:</p>
            <p className="text-gray-800">
              {state.transcript}
              <span className="text-gray-400 italic">{state.interimTranscript}</span>
            </p>
          </div>
        )}

        {/* Error display */}
        {state.error && (
          <div className="w-full max-w-md bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-700">{state.error}</p>
          </div>
        )}
      </div>

      {/* Language selector */}
      <div className="absolute top-0 right-0">
        <button
          onClick={() => setShowLanguageSelector(!showLanguageSelector)}
          className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors"
        >
          {SUPPORTED_LANGUAGES[state.language]}
        </button>
        
        {showLanguageSelector && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
            {Object.entries(SUPPORTED_LANGUAGES).map(([code, name]) => (
              <button
                key={code}
                onClick={() => handleLanguageChange(code as SupportedLanguage)}
                className={`
                  w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors
                  ${state.language === code ? 'text-primary-600 font-medium' : 'text-gray-700'}
                `}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Voice command hints */}
      <div className="mt-6 text-center">
        <p className="text-xs text-gray-400 mb-2">Try saying:</p>
        <div className="flex flex-wrap justify-center gap-2">
          {['"Add milk"', '"Buy 3 apples"', '"Remove bread"', '"Check eggs"'].map((hint) => (
            <span
              key={hint}
              className="text-xs px-2 py-1 bg-gray-50 text-gray-500 rounded-full"
            >
              {hint}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
