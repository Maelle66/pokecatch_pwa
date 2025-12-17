/* ===================================
   UI - PokéCatch
   Manipulation du DOM et affichage
   =================================== */

import { translateType, getTypeEmoji } from './api.js';
import { getTeam, getPokedex, getStats, removeFromTeam, toggleFavorite } from './storage.js';

/* ===================================
   Carte Pokémon
   =================================== */

/**
 * Affiche un Pokémon dans la carte principale
 * @param {Object} pokemon - Données du Pokémon
 */
export function displayPokemon(pokemon) {
    const card = document.getElementById('pokemon-card');
    const nameEl = document.getElementById('pokemon-name');
    const idEl = document.getElementById('pokemon-id');
    const imageEl = document.getElementById('pokemon-image');
    const typesEl = document.getElementById('pokemon-types');
    const shinyIndicator = document.getElementById('shiny-indicator');
    
    // Animation de sortie puis entrée
    card.classList.add('exiting');
    
    setTimeout(() => {
        // Nom et ID
        nameEl.textContent = capitalize(pokemon.name);
        idEl.textContent = `#${String(pokemon.id).padStart(3, '0')}`;
        
        // Image
        imageEl.src = pokemon.sprite;
        imageEl.alt = pokemon.name;
        
        // Types
        typesEl.innerHTML = pokemon.types.map(type => `
            <span class="type-badge type-${type}">
                ${getTypeEmoji(type)} ${translateType(type)}
            </span>
        `).join('');
        
        // Indicateur Shiny
        if (pokemon.isShiny) {
            shinyIndicator.classList.remove('hidden');
            card.classList.add('shiny');
        } else {
            shinyIndicator.classList.add('hidden');
            card.classList.remove('shiny');
        }
        
        card.classList.remove('exiting');
        card.classList.add('entering');
        
        setTimeout(() => {
            card.classList.remove('entering');
        }, 400);
    }, 300);
}

/**
 * Met à jour l'affichage des tentatives restantes
 * @param {number} attempts - Nombre de tentatives restantes
 */
export function updateAttempts(attempts) {
    const attemptsEl = document.getElementById('attempts-left');
    attemptsEl.textContent = `(${attempts}/3)`;
    
    // Changer la couleur selon les tentatives
    if (attempts === 1) {
        attemptsEl.style.color = 'var(--pokecatch-color-danger)';
    } else if (attempts === 2) {
        attemptsEl.style.color = 'var(--pokecatch-color-warning)';
    } else {
        attemptsEl.style.color = 'inherit';
    }
}

/**
 * Affiche un message de feedback
 * @param {string} message - Texte du message
 * @param {string} type - 'success', 'error', ou 'info'
 * @param {number} duration - Durée d'affichage en ms
 */
export function showMessage(message, type = 'info', duration = 3000) {
    const messageEl = document.getElementById('catch-message');
    
    messageEl.textContent = message;
    messageEl.className = `catch-message ${type}`;
    messageEl.classList.remove('hidden');
    
    if (duration > 0) {
        setTimeout(() => {
            messageEl.classList.add('hidden');
        }, duration);
    }
}

/**
 * Cache le message
 */
export function hideMessage() {
    const messageEl = document.getElementById('catch-message');
    messageEl.classList.add('hidden');
}

/* ===================================
   Animations
   =================================== */

/**
 * Lance l'animation de capture
 * @param {boolean} success - Si la capture est réussie
 * @returns {Promise<void>}
 */
export function playCaptureAnimation(success) {
    return new Promise((resolve) => {
        const animation = document.getElementById('capture-animation');
        
        animation.classList.remove('hidden', 'success', 'failure');
        
        setTimeout(() => {
            if (success) {
                animation.classList.add('success');
            } else {
                animation.classList.add('failure');
            }
            
            setTimeout(() => {
                animation.classList.add('hidden');
                resolve();
            }, success ? 1000 : 800);
        }, 100);
    });
}

/**
 * Fait trembler un élément
 * @param {HTMLElement} element
 */
export function shake(element) {
    element.classList.add('shaking');
    setTimeout(() => {
        element.classList.remove('shaking');
    }, 500);
}

/* ===================================
   Modales
   =================================== */

/**
 * Ouvre une modale
 * @param {string} modalId - ID de la modale
 */
export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Ferme une modale
 * @param {string} modalId - ID de la modale
 */
export function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

/**
 * Affiche l'équipe dans la modale
 */
export function displayTeam() {
    const team = getTeam();
    const teamList = document.getElementById('team-list');
    
    if (team.length === 0) {
        teamList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎯</div>
                <p class="empty-state-text">Aucun Pokémon capturé</p>
                <p>Lancez des Pokéballs pour commencer votre aventure !</p>
            </div>
        `;
        return;
    }
    
    teamList.innerHTML = team.map((pokemon, index) => `
        <div class="team-pokemon ${pokemon.favorite ? 'favorite' : ''}" data-index="${index}">
            <img src="${pokemon.sprite}" alt="${pokemon.name}">
            <div class="team-pokemon-name">${capitalize(pokemon.name)}</div>
            <div class="team-pokemon-id">#${String(pokemon.id).padStart(3, '0')}</div>
            ${pokemon.isShiny ? '<div style="font-size: 0.75rem;">✨ Shiny</div>' : ''}
            <div class="team-pokemon-actions">
                <button class="team-btn favorite-btn" data-index="${index}" title="Favori">
                    ${pokemon.favorite ? '⭐' : '☆'}
                </button>
                <button class="team-btn delete-btn" data-index="${index}" title="Libérer">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
    
    // Attacher les événements
    attachTeamEvents();
}

/**
 * Affiche le Pokédex dans la modale
 */
export function displayPokedex() {
    const pokedex = getPokedex();
    const pokedexList = document.getElementById('pokedex-list');
    
    if (pokedex.length === 0) {
        pokedexList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📖</div>
                <p class="empty-state-text">Pokédex vide</p>
                <p>Rencontrez des Pokémon pour remplir votre Pokédex !</p>
            </div>
        `;
        return;
    }
    
    // Trier par ID
    const sortedPokedex = [...pokedex].sort((a, b) => a.id - b.id);
    
    pokedexList.innerHTML = sortedPokedex.map(pokemon => `
        <div class="pokedex-entry ${pokemon.isShiny ? 'shiny' : ''}">
            <img src="${pokemon.sprite}" alt="${pokemon.name}">
            <div class="pokedex-entry-name">${capitalize(pokemon.name)}</div>
            <div class="pokedex-entry-id">#${String(pokemon.id).padStart(3, '0')}</div>
            ${pokemon.isShiny ? '<div style="font-size: 0.625rem;">✨</div>' : ''}
        </div>
    `).join('');
}

/**
 * Attache les événements aux boutons de l'équipe
 */
function attachTeamEvents() {
    // Boutons favoris
    document.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = parseInt(btn.dataset.index);
            const newStatus = toggleFavorite(index);
            btn.textContent = newStatus ? '⭐' : '☆';
            
            // Mettre à jour la carte parent
            const card = btn.closest('.team-pokemon');
            if (newStatus) {
                card.classList.add('favorite');
            } else {
                card.classList.remove('favorite');
            }
        });
    });
    
    // Boutons supprimer
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const index = parseInt(btn.dataset.index);
            showDeleteConfirmation(index);
        });
    });
}

/**
 * Affiche la confirmation de suppression
 * @param {number} index - Index du Pokémon
 */
function showDeleteConfirmation(index) {
    const team = getTeam();
    const pokemon = team[index];
    
    if (!pokemon) return;
    
    const messageEl = document.getElementById('delete-message');
    messageEl.textContent = `Voulez-vous vraiment libérer ${capitalize(pokemon.name)} ?`;
    
    openModal('delete-modal');
    
    // Attacher l'événement de confirmation
    const confirmBtn = document.getElementById('confirm-delete');
    const cancelBtn = document.getElementById('cancel-delete');
    
    const handleConfirm = () => {
        removeFromTeam(index);
        closeModal('delete-modal');
        displayTeam();
        updateTeamCount();
        confirmBtn.removeEventListener('click', handleConfirm);
        cancelBtn.removeEventListener('click', handleCancel);
    };
    
    const handleCancel = () => {
        closeModal('delete-modal');
        confirmBtn.removeEventListener('click', handleConfirm);
        cancelBtn.removeEventListener('click', handleCancel);
    };
    
    confirmBtn.addEventListener('click', handleConfirm);
    cancelBtn.addEventListener('click', handleCancel);
}

/* ===================================
   Statistiques
   =================================== */

/**
 * Met à jour l'affichage des statistiques
 */
export function updateStats() {
    const stats = getStats();
    const statsText = document.getElementById('stats-text');
    
    const captureRate = stats.encounters > 0 
        ? Math.round((stats.captured / stats.encounters) * 100)
        : 0;
    
    statsText.textContent = `${stats.captured} capturés sur ${stats.encounters} rencontres (${captureRate}%)`;
    
    if (stats.shiniesFound > 0) {
        statsText.textContent += ` | ✨ ${stats.shiniesFound} shiny${stats.shiniesFound > 1 ? 's' : ''}`;
    }
}

/**
 * Met à jour le compteur d'équipe
 */
export function updateTeamCount() {
    const team = getTeam();
    const countEl = document.getElementById('team-count');
    countEl.textContent = team.length;
    
    // Animation de mise à jour
    countEl.classList.add('updated');
    setTimeout(() => {
        countEl.classList.remove('updated');
    }, 500);
}

/* ===================================
   États des boutons
   =================================== */

/**
 * Active/désactive le bouton de capture
 * @param {boolean} enabled
 */
export function setCatchButtonEnabled(enabled) {
    const btn = document.getElementById('catch-btn');
    btn.disabled = !enabled;
}

/**
 * Active/désactive le bouton de fuite
 * @param {boolean} enabled
 */
export function setFleeButtonEnabled(enabled) {
    const btn = document.getElementById('flee-btn');
    btn.disabled = !enabled;
}

/* ===================================
   Utilitaires
   =================================== */

/**
 * Capitalise la première lettre
 * @param {string} str
 * @returns {string}
 */
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Initialise les événements des modales
 */
export function initModalEvents() {
    // Fermeture des modales au clic sur le fond
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Boutons de fermeture
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Bouton équipe
    document.getElementById('team-btn').addEventListener('click', () => {
        displayTeam();
        openModal('team-modal');
    });
    
    // Bouton Pokédex
    document.getElementById('pokedex-btn').addEventListener('click', () => {
        displayPokedex();
        openModal('pokedex-modal');
    });
    
    // Fermeture avec Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                closeModal(modal.id);
            });
        }
    });
}