/* ===================================
   PokéAPI - PokéCatch
   Récupération d'UN Pokémon à la fois
   =================================== */

const API_BASE_URL = 'https://pokeapi.co/api/v2';

/**
 * Récupère un Pokémon aléatoire de la Gen 1 (1-151)
 * @returns {Promise<Object>} Données du Pokémon
 */
export async function getRandomPokemon() {
    try {
        // Générer un ID aléatoire entre 1 et 151 (Gen 1 uniquement)
        const randomId = Math.floor(Math.random() * 151) + 1;
        
        // Récupérer UN seul Pokémon (pas de triche avec /pokemon?limit=151)
        const response = await fetch(`${API_BASE_URL}/pokemon/${randomId}`);
        
        if (!response.ok) {
            throw new Error(`Erreur API: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Déterminer si c'est un shiny (1/512 chance)
        const isShiny = Math.random() < (1 / 512);
        
        // Formater les données pour l'application
        return formatPokemonData(data, isShiny);
        
    } catch (error) {
        console.error('Erreur lors de la récupération du Pokémon:', error);
        throw error;
    }
}

/**
 * Formate les données brutes de l'API
 * @param {Object} data - Données brutes de l'API
 * @param {boolean} isShiny - Si le Pokémon est shiny
 * @returns {Object} Données formatées
 */
function formatPokemonData(data, isShiny) {
    return {
        id: data.id,
        name: data.name,
        types: data.types.map(t => t.type.name),
        sprite: isShiny ? data.sprites.front_shiny : data.sprites.front_default,
        spriteBack: isShiny ? data.sprites.back_shiny : data.sprites.back_default,
        isShiny: isShiny,
        caught: false,
        favorite: false,
        timestamp: Date.now()
    };
}

/**
 * Récupère les données d'un Pokémon spécifique par ID
 * @param {number} id - ID du Pokémon (1-151)
 * @returns {Promise<Object>} Données du Pokémon
 */
export async function getPokemonById(id) {
    try {
        if (id < 1 || id > 151) {
            throw new Error('ID invalide. Doit être entre 1 et 151.');
        }
        
        const response = await fetch(`${API_BASE_URL}/pokemon/${id}`);
        
        if (!response.ok) {
            throw new Error(`Erreur API: ${response.status}`);
        }
        
        const data = await response.json();
        return formatPokemonData(data, false);
        
    } catch (error) {
        console.error(`Erreur lors de la récupération du Pokémon #${id}:`, error);
        throw error;
    }
}

/**
 * Traduit le nom du type en français
 * @param {string} type - Nom du type en anglais
 * @returns {string} Nom du type en français
 */
export function translateType(type) {
    const translations = {
        normal: 'Normal',
        fire: 'Feu',
        water: 'Eau',
        electric: 'Électrik',
        grass: 'Plante',
        ice: 'Glace',
        fighting: 'Combat',
        poison: 'Poison',
        ground: 'Sol',
        flying: 'Vol',
        psychic: 'Psy',
        bug: 'Insecte',
        rock: 'Roche',
        ghost: 'Spectre',
        dragon: 'Dragon',
        dark: 'Ténèbres',
        steel: 'Acier',
        fairy: 'Fée'
    };
    
    return translations[type] || type;
}

/**
 * Obtient l'emoji du type
 * @param {string} type - Nom du type
 * @returns {string} Emoji correspondant
 */
export function getTypeEmoji(type) {
    const emojis = {
        normal: '⚪',
        fire: '🔥',
        water: '💧',
        electric: '⚡',
        grass: '🌿',
        ice: '❄️',
        fighting: '👊',
        poison: '☠️',
        ground: '🌍',
        flying: '🦅',
        psychic: '🔮',
        bug: '🐛',
        rock: '🪨',
        ghost: '👻',
        dragon: '🐉',
        dark: '🌙',
        steel: '⚙️',
        fairy: '🧚'
    };
    
    return emojis[type] || '❓';
}

/**
 * Précharge les sprites pour un affichage plus rapide
 * @param {string} spriteUrl - URL du sprite
 * @returns {Promise<void>}
 */
export function preloadSprite(spriteUrl) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Échec du préchargement'));
        img.src = spriteUrl;
    });
}

/**
 * Vérifie si l'API est accessible
 * @returns {Promise<boolean>}
 */
export async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/pokemon/1`, {
            method: 'HEAD'
        });
        return response.ok;
    } catch (error) {
        console.error('API PokéAPI inaccessible:', error);
        return false;
    }
}