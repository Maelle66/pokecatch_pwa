/* ===================================
   Storage - PokéCatch
   Gestion du localStorage (max 6 + Pokédex)
   =================================== */

const STORAGE_KEYS = {
    TEAM: 'pokecatch_team',
    POKEDEX: 'pokecatch_pokedex',
    STATS: 'pokecatch_stats',
    THEME: 'pokecatch_theme'
};

const MAX_TEAM_SIZE = 6;

/* ===================================
   Équipe (max 6 Pokémon capturés)
   =================================== */

/**
 * Récupère l'équipe actuelle
 * @returns {Array} Tableau des Pokémon capturés (max 6)
 */
export function getTeam() {
    try {
        const team = localStorage.getItem(STORAGE_KEYS.TEAM);
        return team ? JSON.parse(team) : [];
    } catch (error) {
        console.error('Erreur lors de la récupération de l\'équipe:', error);
        return [];
    }
}

/**
 * Ajoute un Pokémon à l'équipe
 * @param {Object} pokemon - Données du Pokémon
 * @returns {boolean} true si ajouté, false si équipe pleine
 */
export function addToTeam(pokemon) {
    try {
        const team = getTeam();
        
        // Vérifier si l'équipe est pleine
        if (team.length >= MAX_TEAM_SIZE) {
            console.warn('Équipe pleine! Maximum 6 Pokémon.');
            return false;
        }
        
        // Vérifier si le Pokémon n'est pas déjà dans l'équipe
        if (team.some(p => p.id === pokemon.id && p.isShiny === pokemon.isShiny)) {
            console.warn('Ce Pokémon est déjà dans l\'équipe.');
            return false;
        }
        
        // Marquer comme capturé et ajouter timestamp
        pokemon.caught = true;
        pokemon.capturedAt = Date.now();
        
        team.push(pokemon);
        localStorage.setItem(STORAGE_KEYS.TEAM, JSON.stringify(team));
        
        return true;
        
    } catch (error) {
        console.error('Erreur lors de l\'ajout à l\'équipe:', error);
        return false;
    }
}

/**
 * Supprime un Pokémon de l'équipe
 * @param {number} index - Index du Pokémon dans l'équipe
 * @returns {boolean} true si supprimé
 */
export function removeFromTeam(index) {
    try {
        const team = getTeam();
        
        if (index < 0 || index >= team.length) {
            console.error('Index invalide');
            return false;
        }
        
        team.splice(index, 1);
        localStorage.setItem(STORAGE_KEYS.TEAM, JSON.stringify(team));
        
        return true;
        
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        return false;
    }
}

/**
 * Toggle le statut favori d'un Pokémon
 * @param {number} index - Index du Pokémon dans l'équipe
 * @returns {boolean} Nouveau statut favori
 */
export function toggleFavorite(index) {
    try {
        const team = getTeam();
        
        if (index < 0 || index >= team.length) {
            console.error('Index invalide');
            return false;
        }
        
        team[index].favorite = !team[index].favorite;
        localStorage.setItem(STORAGE_KEYS.TEAM, JSON.stringify(team));
        
        return team[index].favorite;
        
    } catch (error) {
        console.error('Erreur lors du toggle favori:', error);
        return false;
    }
}

/**
 * Vérifie si l'équipe est pleine
 * @returns {boolean}
 */
export function isTeamFull() {
    return getTeam().length >= MAX_TEAM_SIZE;
}

/* ===================================
   Pokédex (historique de tous les Pokémon)
   =================================== */

/**
 * Récupère le Pokédex complet
 * @returns {Array} Historique de tous les Pokémon rencontrés
 */
export function getPokedex() {
    try {
        const pokedex = localStorage.getItem(STORAGE_KEYS.POKEDEX);
        return pokedex ? JSON.parse(pokedex) : [];
    } catch (error) {
        console.error('Erreur lors de la récupération du Pokédex:', error);
        return [];
    }
}

/**
 * Ajoute un Pokémon au Pokédex
 * @param {Object} pokemon - Données du Pokémon
 */
export function addToPokedex(pokemon) {
    try {
        const pokedex = getPokedex();
        
        // Créer une entrée du Pokédex
        const entry = {
            id: pokemon.id,
            name: pokemon.name,
            types: pokemon.types,
            sprite: pokemon.sprite,
            isShiny: pokemon.isShiny,
            encounteredAt: Date.now()
        };
        
        // Ajouter uniquement si pas déjà présent (même ID + même statut shiny)
        const exists = pokedex.some(p => 
            p.id === entry.id && p.isShiny === entry.isShiny
        );
        
        if (!exists) {
            pokedex.push(entry);
            localStorage.setItem(STORAGE_KEYS.POKEDEX, JSON.stringify(pokedex));
        }
        
    } catch (error) {
        console.error('Erreur lors de l\'ajout au Pokédex:', error);
    }
}

/* ===================================
   Statistiques
   =================================== */

/**
 * Récupère les statistiques
 * @returns {Object} Stats du joueur
 */
export function getStats() {
    try {
        const stats = localStorage.getItem(STORAGE_KEYS.STATS);
        return stats ? JSON.parse(stats) : {
            encounters: 0,
            captured: 0,
            failed: 0,
            fled: 0,
            shiniesFound: 0,
            totalAttempts: 0
        };
    } catch (error) {
        console.error('Erreur lors de la récupération des stats:', error);
        return {
            encounters: 0,
            captured: 0,
            failed: 0,
            fled: 0,
            shiniesFound: 0,
            totalAttempts: 0
        };
    }
}

/**
 * Met à jour les statistiques
 * @param {Object} updates - Objet avec les stats à mettre à jour
 */
export function updateStats(updates) {
    try {
        const stats = getStats();
        Object.assign(stats, updates);
        localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch (error) {
        console.error('Erreur lors de la mise à jour des stats:', error);
    }
}

/**
 * Incrémente une statistique
 * @param {string} statKey - Clé de la stat à incrémenter
 * @param {number} amount - Montant à ajouter (défaut: 1)
 */
export function incrementStat(statKey, amount = 1) {
    try {
        const stats = getStats();
        stats[statKey] = (stats[statKey] || 0) + amount;
        localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch (error) {
        console.error('Erreur lors de l\'incrémentation:', error);
    }
}

/* ===================================
   Thème
   =================================== */

/**
 * Récupère la préférence de thème
 * @returns {string} 'light' ou 'dark'
 */
export function getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
}

/**
 * Sauvegarde la préférence de thème
 * @param {string} theme - 'light' ou 'dark'
 */
export function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

/* ===================================
   Utilitaires
   =================================== */

/**
 * Réinitialise toutes les données
 */
export function clearAllData() {
    if (confirm('Voulez-vous vraiment tout réinitialiser ? Cette action est irréversible.')) {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        console.log('Toutes les données ont été effacées.');
        return true;
    }
    return false;
}

/**
 * Exporte les données en JSON
 * @returns {string} Données au format JSON
 */
export function exportData() {
    return JSON.stringify({
        team: getTeam(),
        pokedex: getPokedex(),
        stats: getStats(),
        theme: getTheme(),
        exportedAt: new Date().toISOString()
    }, null, 2);
}

/**
 * Importe des données depuis JSON
 * @param {string} jsonData - Données au format JSON
 * @returns {boolean} true si succès
 */
export function importData(jsonData) {
    try {
        const data = JSON.parse(jsonData);
        
        if (data.team) localStorage.setItem(STORAGE_KEYS.TEAM, JSON.stringify(data.team));
        if (data.pokedex) localStorage.setItem(STORAGE_KEYS.POKEDEX, JSON.stringify(data.pokedex));
        if (data.stats) localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(data.stats));
        if (data.theme) localStorage.setItem(STORAGE_KEYS.THEME, data.theme);
        
        console.log('Données importées avec succès!');
        return true;
        
    } catch (error) {
        console.error('Erreur lors de l\'importation:', error);
        return false;
    }
}