/* ===================================
   Capture - PokéCatch
   Logique de capture: 3 tentatives, 10-15%
   =================================== */

const MAX_ATTEMPTS = 3;
const CAPTURE_RATE_MIN = 0.10; // 10%
const CAPTURE_RATE_MAX = 0.15; // 15%

/**
 * État du combat actuel
 */
let currentEncounter = {
    pokemon: null,
    attemptsLeft: MAX_ATTEMPTS,
    isActive: false
};

/**
 * Démarre une nouvelle rencontre
 * @param {Object} pokemon - Données du Pokémon
 */
export function startEncounter(pokemon) {
    currentEncounter = {
        pokemon: pokemon,
        attemptsLeft: MAX_ATTEMPTS,
        isActive: true
    };
    
    return currentEncounter;
}

/**
 * Tente de capturer le Pokémon
 * @returns {Object} Résultat de la tentative
 */
export function attemptCapture() {
    if (!currentEncounter.isActive) {
        return {
            success: false,
            message: 'Aucune rencontre active',
            ended: true
        };
    }
    
    if (currentEncounter.attemptsLeft <= 0) {
        return {
            success: false,
            message: 'Plus de tentatives disponibles',
            ended: true
        };
    }
    
    // Calculer le taux de capture aléatoire entre 10% et 15%
    const captureRate = Math.random() * (CAPTURE_RATE_MAX - CAPTURE_RATE_MIN) + CAPTURE_RATE_MIN;
    const roll = Math.random();
    
    // Décrémenter les tentatives
    currentEncounter.attemptsLeft--;
    
    // Vérifier le succès
    const success = roll < captureRate;
    
    if (success) {
        // Capture réussie!
        currentEncounter.isActive = false;
        return {
            success: true,
            pokemon: currentEncounter.pokemon,
            message: getCaptureSuccessMessage(currentEncounter.pokemon),
            attemptsLeft: currentEncounter.attemptsLeft,
            ended: true
        };
    }
    
    // Capture échouée
    if (currentEncounter.attemptsLeft === 0) {
        // Plus de tentatives, le Pokémon fuit
        currentEncounter.isActive = false;
        return {
            success: false,
            message: `${getPokemonDisplayName(currentEncounter.pokemon)} s'est enfui...`,
            attemptsLeft: 0,
            ended: true,
            fled: true
        };
    }
    
    // Encore des tentatives
    return {
        success: false,
        message: getCaptureFailMessage(),
        attemptsLeft: currentEncounter.attemptsLeft,
        ended: false
    };
}

/**
 * Le joueur fuit le combat
 * @returns {Object} Résultat de la fuite
 */
export function flee() {
    if (!currentEncounter.isActive) {
        return {
            success: false,
            message: 'Aucune rencontre active'
        };
    }
    
    currentEncounter.isActive = false;
    
    return {
        success: true,
        message: 'Vous avez fui le combat.',
        fled: true
    };
}

/**
 * Récupère l'état actuel de la rencontre
 * @returns {Object} État de la rencontre
 */
export function getCurrentEncounter() {
    return { ...currentEncounter };
}

/**
 * Réinitialise la rencontre
 */
export function resetEncounter() {
    currentEncounter = {
        pokemon: null,
        attemptsLeft: MAX_ATTEMPTS,
        isActive: false
    };
}

/**
 * Vérifie si une rencontre est active
 * @returns {boolean}
 */
export function isEncounterActive() {
    return currentEncounter.isActive;
}

/**
 * Obtient le nombre de tentatives restantes
 * @returns {number}
 */
export function getAttemptsLeft() {
    return currentEncounter.attemptsLeft;
}

/* ===================================
   Messages
   =================================== */

/**
 * Génère un message de succès personnalisé
 * @param {Object} pokemon - Pokémon capturé
 * @returns {string}
 */
function getCaptureSuccessMessage(pokemon) {
    const messages = [
        `Bravo ! ${getPokemonDisplayName(pokemon)} a été capturé !`,
        `Gotcha ! ${getPokemonDisplayName(pokemon)} rejoint votre équipe !`,
        `Excellent ! ${getPokemonDisplayName(pokemon)} est maintenant vôtre !`,
        `Victoire ! ${getPokemonDisplayName(pokemon)} a été attrapé !`
    ];
    
    if (pokemon.isShiny) {
        return `✨ INCROYABLE ! Vous avez capturé un ${getPokemonDisplayName(pokemon)} SHINY ! ✨`;
    }
    
    return messages[Math.floor(Math.random() * messages.length)];
}

/**
 * Génère un message d'échec aléatoire
 * @returns {string}
 */
function getCaptureFailMessage() {
    const messages = [
        'Oh non ! Le Pokémon s\'est échappé !',
        'Raté ! La Pokéball s\'est ouverte...',
        'Presque ! Réessayez !',
        'Le Pokémon a résisté !',
        'Zut ! Il s\'est libéré !'
    ];
    
    return messages[Math.floor(Math.random() * messages.length)];
}

/**
 * Obtient le nom d'affichage du Pokémon
 * @param {Object} pokemon
 * @returns {string}
 */
function getPokemonDisplayName(pokemon) {
    // Capitalise la première lettre
    return pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
}

/* ===================================
   Calculs de taux
   =================================== */

/**
 * Calcule le taux de capture basé sur divers facteurs
 * @param {Object} pokemon - Données du Pokémon
 * @param {number} attemptsUsed - Nombre de tentatives déjà utilisées
 * @returns {number} Taux de capture entre 0 et 1
 */
export function calculateCaptureRate(pokemon, attemptsUsed = 0) {
    let baseRate = Math.random() * (CAPTURE_RATE_MAX - CAPTURE_RATE_MIN) + CAPTURE_RATE_MIN;
    
    // Bonus léger pour chaque tentative échouée (jusqu'à +2% par tentative)
    const attemptBonus = attemptsUsed * 0.02;
    
    // Les Pokémon légendaires seraient plus difficiles (si implémenté)
    // const legendaryPenalty = pokemon.isLegendary ? -0.05 : 0;
    
    return Math.min(baseRate + attemptBonus, 0.25); // Cap à 25%
}

/**
 * Simule le calcul de capture pour statistiques
 * @returns {Object} Statistiques de simulation
 */
export function simulateCaptureRates(iterations = 1000) {
    let successes = 0;
    let totalAttempts = 0;
    
    for (let i = 0; i < iterations; i++) {
        let attempts = 0;
        let captured = false;
        
        while (attempts < MAX_ATTEMPTS && !captured) {
            attempts++;
            totalAttempts++;
            
            const rate = Math.random() * (CAPTURE_RATE_MAX - CAPTURE_RATE_MIN) + CAPTURE_RATE_MIN;
            if (Math.random() < rate) {
                captured = true;
                successes++;
            }
        }
    }
    
    return {
        iterations,
        successRate: (successes / iterations * 100).toFixed(2) + '%',
        averageAttempts: (totalAttempts / iterations).toFixed(2),
        totalSuccesses: successes,
        totalFailures: iterations - successes
    };
}

/* ===================================
   Constantes exportées
   =================================== */

export const CAPTURE_CONFIG = {
    MAX_ATTEMPTS,
    CAPTURE_RATE_MIN,
    CAPTURE_RATE_MAX,
    SHINY_RATE: 1 / 512
};