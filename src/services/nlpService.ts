import { ParsedCommand, ParsedItem, CommandType, SearchFilters, SupportedLanguage } from '../types';
import { findProduct, categorizeItem } from '../data/products';

// Command patterns for different languages
const COMMAND_PATTERNS: Record<SupportedLanguage, Record<CommandType, RegExp[]>> = {
  'en-US': {
    remove: [
      /^(?:remove|delete|take off|cross off|scratch|cancel|take out|get rid of)\s+(.+?)(?:\s+from\s+(?:my|the)\s+list)?$/i,
      /^(?:i don't need|i no longer need|forget|forget about|skip|don't need|no longer need)\s+(.+)$/i,
      /^(.+?)\s+(?:remove|delete|take off)$/i,
    ],
    clear: [
      /^(?:clear|empty|reset|delete|remove)\s+(?:my|the|all|entire)?\s*(?:shopping)?\s*(?:list|cart)$/i,
      /^(?:start|begin)\s+(?:a\s+)?(?:new|fresh)\s+(?:list|cart)$/i,
      /^(?:delete|remove|clear)\s+(?:everything|all|all items)$/i,
    ],
    check: [
      /^(?:check|mark|tick|complete|done|got|bought|finished|purchased)\s+(.+?)(?:\s+(?:off|done|as done))?$/i,
      /^(?:i got|i bought|i have|we got|we have|got the|bought the|have the)\s+(.+)$/i,
      /^(.+?)\s+(?:is done|is bought|is checked|is complete|done|bought|checked)$/i,
    ],
    uncheck: [
      /^(?:uncheck|unmark|untick|undo)\s+(.+)$/i,
      /^(?:i still need|bring back|put back|need again)\s+(.+)$/i,
    ],
    search: [
      /^(?:search|find|look for|show me|where is|where are|look up|search for)\s+(.+)$/i,
      /^(?:what|which)\s+(.+?)\s+(?:do we have|is on the list|are on the list)$/i,
    ],
    list: [
      /^(?:show|read|tell me|what's on|what is on|display|list|view)\s+(?:my|the)?\s*(?:shopping)?\s*(?:list|cart)$/i,
      /^what\s+(?:do i need|do we need|items|products)$/i,
      /^(?:my list|the list|shopping list|show list|read list)$/i,
    ],
    help: [
      /^(?:help|what can you do|commands|how do i|instructions|how does this work)$/i,
    ],
    undo: [
      /^(?:undo|go back|reverse|cancel that|take that back|undo that)$/i,
    ],
    add: [
      /^(?:add|put|get|buy|pick up|grab|i need|i want|we need|get me|can you add|please add|i want to buy|i'd like|i would like)\s+(.+?)(?:\s+to\s+(?:my|the)\s+(?:list|cart))?$/i,
      /^(.+?)\s+(?:please|to my list|to the list|to the cart|to my cart)$/i,
    ],
    unknown: [],
  },
  'en-GB': {
    add: [
      /^(?:add|put|get|buy|pick up|grab|i need|i want|we need|get me|can you add|please add|i want to buy|i'd like|i would like)\s+(.+?)(?:\s+to\s+(?:my|the)\s+list)?$/i,
    ],
    remove: [
      /^(?:remove|delete|take off|cross off|scratch|cancel|take out|get rid of)\s+(.+?)(?:\s+from\s+(?:my|the)\s+list)?$/i,
    ],
    clear: [/^(?:clear|empty|reset)\s+(?:my|the)?\s*list$/i],
    check: [/^(?:check|mark|tick|complete|done|got|bought)\s+(.+?)(?:\s+(?:off|done))?$/i],
    uncheck: [/^(?:uncheck|unmark|untick)\s+(.+)$/i],
    search: [/^(?:search|find|look for|show me)\s+(.+)$/i],
    list: [/^(?:show|read|what's on)\s+(?:my|the)?\s*list$/i],
    help: [/^(?:help|commands)$/i],
    undo: [/^(?:undo|go back)$/i],
    unknown: [],
  },
  'es-ES': {
    add: [
      /^(?:añadir|agregar|poner|comprar|necesito|quiero|añade|agrega)\s+(.+?)(?:\s+a\s+(?:mi|la)\s+lista)?$/i,
    ],
    remove: [
      /^(?:quitar|eliminar|borrar|sacar|remover)\s+(.+?)(?:\s+de\s+(?:mi|la)\s+lista)?$/i,
    ],
    clear: [/^(?:vaciar|limpiar|borrar)\s+(?:mi|la)?\s*lista$/i],
    check: [/^(?:marcar|tachar|listo|comprado)\s+(.+)$/i],
    uncheck: [/^(?:desmarcar)\s+(.+)$/i],
    search: [/^(?:buscar|encontrar|mostrar)\s+(.+)$/i],
    list: [/^(?:mostrar|leer|ver)\s+(?:mi|la)?\s*lista$/i],
    help: [/^(?:ayuda|comandos)$/i],
    undo: [/^(?:deshacer|volver)$/i],
    unknown: [],
  },
  'fr-FR': {
    add: [
      /^(?:ajouter|mettre|acheter|je veux|j'ai besoin de?|ajoute)\s+(.+?)(?:\s+(?:à|sur)\s+(?:ma|la)\s+liste)?$/i,
    ],
    remove: [
      /^(?:enlever|supprimer|retirer|effacer)\s+(.+?)(?:\s+de\s+(?:ma|la)\s+liste)?$/i,
    ],
    clear: [/^(?:vider|effacer)\s+(?:ma|la)?\s*liste$/i],
    check: [/^(?:cocher|marquer|fait|acheté)\s+(.+)$/i],
    uncheck: [/^(?:décocher)\s+(.+)$/i],
    search: [/^(?:chercher|trouver|montrer)\s+(.+)$/i],
    list: [/^(?:montrer|lire|voir)\s+(?:ma|la)?\s*liste$/i],
    help: [/^(?:aide|commandes)$/i],
    undo: [/^(?:annuler|retour)$/i],
    unknown: [],
  },
  'de-DE': {
    add: [
      /^(?:hinzufügen|kaufen|ich brauche|ich möchte|füge hinzu)\s+(.+?)(?:\s+(?:zu|auf)\s+(?:meine|die)\s+Liste)?$/i,
    ],
    remove: [
      /^(?:entfernen|löschen|streichen)\s+(.+?)(?:\s+von\s+(?:meiner|der)\s+Liste)?$/i,
    ],
    clear: [/^(?:leeren|löschen)\s+(?:meine|die)?\s*Liste$/i],
    check: [/^(?:abhaken|markieren|gekauft)\s+(.+)$/i],
    uncheck: [/^(?:abhaken rückgängig)\s+(.+)$/i],
    search: [/^(?:suchen|finden|zeigen)\s+(.+)$/i],
    list: [/^(?:zeigen|lesen|was ist auf)\s+(?:meiner|der)?\s*Liste$/i],
    help: [/^(?:hilfe|befehle)$/i],
    undo: [/^(?:rückgängig|zurück)$/i],
    unknown: [],
  },
  'it-IT': {
    add: [
      /^(?:aggiungi|metti|compra|ho bisogno di?|voglio)\s+(.+?)(?:\s+(?:alla|sulla)\s+(?:mia)?\s*lista)?$/i,
    ],
    remove: [
      /^(?:rimuovi|elimina|togli|cancella)\s+(.+?)(?:\s+dalla\s+(?:mia)?\s*lista)?$/i,
    ],
    clear: [/^(?:svuota|cancella)\s+(?:la\s+mia)?\s*lista$/i],
    check: [/^(?:spunta|segna|comprato|fatto)\s+(.+)$/i],
    uncheck: [/^(?:deseleziona)\s+(.+)$/i],
    search: [/^(?:cerca|trova|mostra)\s+(.+)$/i],
    list: [/^(?:mostra|leggi|cosa c'è)\s+(?:sulla\s+mia)?\s*lista$/i],
    help: [/^(?:aiuto|comandi)$/i],
    undo: [/^(?:annulla|indietro)$/i],
    unknown: [],
  },
  'pt-BR': {
    add: [
      /^(?:adicionar|colocar|comprar|preciso de?|quero)\s+(.+?)(?:\s+(?:na|à)\s+(?:minha)?\s*lista)?$/i,
    ],
    remove: [
      /^(?:remover|tirar|apagar|excluir)\s+(.+?)(?:\s+da\s+(?:minha)?\s*lista)?$/i,
    ],
    clear: [/^(?:limpar|esvaziar)\s+(?:a\s+minha)?\s*lista$/i],
    check: [/^(?:marcar|riscar|comprado|pronto)\s+(.+)$/i],
    uncheck: [/^(?:desmarcar)\s+(.+)$/i],
    search: [/^(?:buscar|procurar|mostrar)\s+(.+)$/i],
    list: [/^(?:mostrar|ler|o que tem)\s+(?:na\s+minha)?\s*lista$/i],
    help: [/^(?:ajuda|comandos)$/i],
    undo: [/^(?:desfazer|voltar)$/i],
    unknown: [],
  },
  'hi-IN': {
    add: [
      /^(?:जोड़ो|डालो|खरीदो|मुझे चाहिए|मैं चाहता हूं)\s+(.+?)(?:\s+(?:सूची में|लिस्ट में))?$/i,
    ],
    remove: [
      /^(?:हटाओ|निकालो|मिटाओ)\s+(.+?)(?:\s+(?:सूची से|लिस्ट से))?$/i,
    ],
    clear: [/^(?:सूची साफ करो|लिस्ट खाली करो)$/i],
    check: [/^(?:चेक करो|मार्क करो|हो गया)\s+(.+)$/i],
    uncheck: [/^(?:अनचेक करो)\s+(.+)$/i],
    search: [/^(?:खोजो|ढूंढो|दिखाओ)\s+(.+)$/i],
    list: [/^(?:सूची दिखाओ|लिस्ट पढ़ो)$/i],
    help: [/^(?:मदद|सहायता)$/i],
    undo: [/^(?:वापस करो|रद्द करो)$/i],
    unknown: [],
  },
  'ja-JP': {
    add: [
      /^(?:追加|買う|必要|欲しい)\s*(.+?)(?:\s*(?:をリストに|を追加))?$/i,
    ],
    remove: [
      /^(?:削除|消す|取り消す)\s*(.+?)(?:\s*(?:をリストから))?$/i,
    ],
    clear: [/^(?:リストを空にする|リストをクリア)$/i],
    check: [/^(?:チェック|完了|買った)\s*(.+)$/i],
    uncheck: [/^(?:チェック解除)\s*(.+)$/i],
    search: [/^(?:検索|探す|表示)\s*(.+)$/i],
    list: [/^(?:リストを表示|リストを読む)$/i],
    help: [/^(?:ヘルプ|助け)$/i],
    undo: [/^(?:元に戻す|取り消し)$/i],
    unknown: [],
  },
  'zh-CN': {
    add: [
      /^(?:添加|加入|买|我需要|我想要)\s*(.+?)(?:\s*(?:到列表|添加到))?$/i,
    ],
    remove: [
      /^(?:删除|移除|去掉)\s*(.+?)(?:\s*(?:从列表))?$/i,
    ],
    clear: [/^(?:清空列表|清除列表)$/i],
    check: [/^(?:勾选|标记|完成|买了)\s*(.+)$/i],
    uncheck: [/^(?:取消勾选)\s*(.+)$/i],
    search: [/^(?:搜索|查找|显示)\s*(.+)$/i],
    list: [/^(?:显示列表|读列表)$/i],
    help: [/^(?:帮助|命令)$/i],
    undo: [/^(?:撤销|返回)$/i],
    unknown: [],
  },
};

// Quantity patterns
const QUANTITY_PATTERNS = [
  /(\d+(?:\.\d+)?)\s*(dozen|dz|pack|packs|box|boxes|bag|bags|bottle|bottles|can|cans|jar|jars|gallon|gallons|liter|liters|lb|lbs|pound|pounds|oz|ounces|kg|kilos?|g|grams?|piece|pieces|pcs|roll|rolls|container|containers|carton|cartons|bunch|bunches)?\s*(?:of\s+)?/i,
  /(?:a|an|one)\s+/i,
  /(?:some|few|couple(?:\s+of)?)\s+/i,
];

// Unit normalization
const UNIT_ALIASES: Record<string, string> = {
  dz: 'dozen',
  pack: 'pack',
  packs: 'pack',
  box: 'box',
  boxes: 'box',
  bag: 'bag',
  bags: 'bag',
  bottle: 'bottle',
  bottles: 'bottle',
  can: 'can',
  cans: 'can',
  jar: 'jar',
  jars: 'jar',
  gallon: 'gallon',
  gallons: 'gallon',
  liter: 'liter',
  liters: 'liter',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  oz: 'oz',
  ounces: 'oz',
  kg: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  g: 'g',
  gram: 'g',
  grams: 'g',
  piece: 'piece',
  pieces: 'piece',
  pcs: 'piece',
  roll: 'roll',
  rolls: 'roll',
  container: 'container',
  containers: 'container',
  carton: 'carton',
  cartons: 'carton',
  bunch: 'bunch',
  bunches: 'bunch',
};

// Price filter pattern
const PRICE_PATTERNS = [
  /under\s+\$?(\d+(?:\.\d{2})?)/i,
  /less\s+than\s+\$?(\d+(?:\.\d{2})?)/i,
  /below\s+\$?(\d+(?:\.\d{2})?)/i,
  /max(?:imum)?\s+\$?(\d+(?:\.\d{2})?)/i,
  /\$?(\d+(?:\.\d{2})?)\s+or\s+less/i,
  /between\s+\$?(\d+(?:\.\d{2})?)\s+and\s+\$?(\d+(?:\.\d{2})?)/i,
];

// Attribute patterns
const ATTRIBUTE_PATTERNS = [
  /\b(organic|natural|fresh|local|frozen|canned|dried|raw|cooked)\b/gi,
  /\b(gluten[\s-]?free|dairy[\s-]?free|sugar[\s-]?free|fat[\s-]?free|low[\s-]?fat|low[\s-]?sodium)\b/gi,
  /\b(large|small|medium|extra[\s-]?large|mini|jumbo)\b/gi,
  /\b(whole|sliced|diced|chopped|minced|ground|shredded)\b/gi,
];

// Priority order for matching commands (most specific first)
const COMMAND_PRIORITY: CommandType[] = [
  'clear',
  'help',
  'undo',
  'list',
  'search',
  'check',
  'uncheck',
  'remove',
  'add',
  'unknown',
];

/**
 * Parse a voice transcript into a structured command
 */
export function parseVoiceCommand(
  transcript: string,
  language: SupportedLanguage = 'en-US'
): ParsedCommand {
  const normalizedTranscript = transcript.trim().toLowerCase();
  const patterns = COMMAND_PATTERNS[language] || COMMAND_PATTERNS['en-US'];

  // Try to match command type in priority order (most specific first)
  let commandType: CommandType = 'unknown';
  let matchedContent = normalizedTranscript;

  for (const type of COMMAND_PRIORITY) {
    const regexList = patterns[type] || [];
    for (const regex of regexList) {
      const match = normalizedTranscript.match(regex);
      if (match) {
        commandType = type as CommandType;
        matchedContent = match[1] || '';
        break;
      }
    }
    if (commandType !== 'unknown') break;
  }

  // If no command matched, assume it's an add command
  if (commandType === 'unknown' && normalizedTranscript.length > 0) {
    commandType = 'add';
    matchedContent = normalizedTranscript;
  }

  // Parse items from the matched content
  const items = parseItems(matchedContent);

  // Parse search filters if it's a search command
  const filters = commandType === 'search' ? parseSearchFilters(matchedContent) : undefined;

  return {
    type: commandType,
    items,
    rawText: transcript,
    confidence: calculateConfidence(commandType, items, transcript),
    filters,
  };
}

/**
 * Parse items from a text string
 */
function parseItems(text: string): ParsedItem[] {
  if (!text || text.trim() === '') return [];

  const items: ParsedItem[] = [];
  
  // Split by common delimiters (and, comma, also)
  const itemStrings = text
    .split(/\s*(?:,|and|also|&|plus|\+)\s*/i)
    .filter((s) => s.trim().length > 0);

  for (const itemString of itemStrings) {
    const item = parseSingleItem(itemString.trim());
    if (item && item.name) {
      items.push(item);
    }
  }

  return items;
}

/**
 * Parse a single item string into a ParsedItem
 */
function parseSingleItem(text: string): ParsedItem {
  let workingText = text.toLowerCase().trim();
  let quantity = 1;
  let unit = 'piece';
  const attributes: string[] = [];
  let brand: string | undefined;

  // Extract attributes
  for (const pattern of ATTRIBUTE_PATTERNS) {
    const matches = workingText.match(pattern);
    if (matches) {
      attributes.push(...matches.map((m) => m.toLowerCase().replace(/[\s-]+/g, '-')));
      workingText = workingText.replace(pattern, '').trim();
    }
  }

  // Extract quantity and unit
  for (const pattern of QUANTITY_PATTERNS) {
    const match = workingText.match(pattern);
    if (match) {
      if (match[1]) {
        const parsed = parseFloat(match[1]);
        if (!isNaN(parsed)) {
          quantity = parsed;
        }
      }
      if (match[2]) {
        unit = UNIT_ALIASES[match[2].toLowerCase()] || match[2].toLowerCase();
      }
      workingText = workingText.replace(pattern, '').trim();
      break;
    }
  }

  // Clean up common words
  workingText = workingText
    .replace(/^(the|some|a|an|my|few|more)\s+/i, '')
    .replace(/\s+(please|thanks|thank you)$/i, '')
    .trim();

  // Try to find product in database and get proper name
  const product = findProduct(workingText);
  const name = product?.name || workingText;

  // Get default unit from product if available
  if (product?.units && product.units.length > 0 && unit === 'piece') {
    unit = product.units[0];
  }

  return {
    name,
    quantity,
    unit,
    brand,
    attributes: attributes.length > 0 ? attributes : undefined,
  };
}

/**
 * Parse search filters from text
 */
function parseSearchFilters(text: string): SearchFilters {
  const filters: SearchFilters = {
    query: text,
  };

  // Extract price filters
  for (const pattern of PRICE_PATTERNS) {
    const match = text.match(pattern);
    if (match) {
      filters.maxPrice = parseFloat(match[1]);
      if (match[2]) {
        filters.minPrice = parseFloat(match[1]);
        filters.maxPrice = parseFloat(match[2]);
      }
      break;
    }
  }

  // Check for organic preference
  if (/\borganic\b/i.test(text)) {
    filters.organic = true;
  }

  // Extract attributes
  const attributes: string[] = [];
  for (const pattern of ATTRIBUTE_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) {
      attributes.push(...matches.map((m) => m.toLowerCase()));
    }
  }
  if (attributes.length > 0) {
    filters.attributes = attributes;
  }

  return filters;
}

/**
 * Calculate confidence score for the parsed command
 */
function calculateConfidence(
  commandType: CommandType,
  items: ParsedItem[],
  _rawText: string
): number {
  let confidence = 0.5; // Base confidence

  // Increase confidence if command type was recognized
  if (commandType !== 'unknown') {
    confidence += 0.2;
  }

  // Increase confidence if items were found in database
  for (const item of items) {
    if (findProduct(item.name)) {
      confidence += 0.1;
    }
  }

  // Cap at 1.0
  return Math.min(confidence, 1.0);
}

/**
 * Generate a response message for a command
 */
export function generateCommandResponse(command: ParsedCommand): string {
  const { type, items } = command;

  switch (type) {
    case 'add':
      if (items.length === 0) {
        return "I didn't catch what you want to add. Could you please repeat?";
      }
      if (items.length === 1) {
        const item = items[0];
        return `Adding ${item.quantity} ${item.unit} of ${item.name} to your list.`;
      }
      return `Adding ${items.length} items to your list: ${items.map((i) => i.name).join(', ')}.`;

    case 'remove':
      if (items.length === 0) {
        return "I didn't catch what you want to remove. Could you please repeat?";
      }
      if (items.length === 1) {
        return `Removing ${items[0].name} from your list.`;
      }
      return `Removing ${items.length} items from your list.`;

    case 'clear':
      return 'Clearing your shopping list.';

    case 'check':
      if (items.length === 0) {
        return "I didn't catch what you want to check off. Could you please repeat?";
      }
      return `Marking ${items[0].name} as purchased.`;

    case 'uncheck':
      if (items.length === 0) {
        return "I didn't catch what you want to uncheck. Could you please repeat?";
      }
      return `Unmarking ${items[0].name}.`;

    case 'search':
      return `Searching for ${command.filters?.query || 'items'}...`;

    case 'list':
      return 'Here is your shopping list.';

    case 'help':
      return 'You can say things like "Add milk", "Remove bread", "Check eggs", or "What\'s on my list?"';

    case 'undo':
      return 'Undoing the last action.';

    default:
      return "I didn't understand that. Try saying 'Add milk' or 'Remove bread'.";
  }
}

/**
 * Get category for an item
 */
export function getItemCategory(itemName: string) {
  return categorizeItem(itemName);
}
