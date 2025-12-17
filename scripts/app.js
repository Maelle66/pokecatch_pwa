/* ===================================
   App - PokéCatch
   Point d'entrée principal
   =================================== */

import { getRandomPokemon } from './api.js';
import { 
    getTeam, 
    addToTeam, 
    addToPokedex, 
    isTeamFull, 
    getStats, 
    incrementStat, 
    updateStats as updateStatsStorage 
} from './storage.js';
import { 
    startEncounter, 
    attemptCapture, 
    flee, 
    getAttemptsLeft,
    CAPTURE_CONFIG 
} from './capture.js';
import {
    displayPokemon,
    updateAttempts,
    showMessage,
    hideMessage,
    playCaptureAnimation,
    shake,
    updateStats,
    updateTeamCount,
    setCatchButtonEnabled,
    setFleeButtonEnabled,
    initModalEvents
} from './ui.js';
import {
    initNotifications,
    requestNotificationPermission,
    notifyCaptureSuccess,
    notifyShinyEncounter,
    notifyTeamFull,
    areNotificationsDisabled
} from './notifications.js';
import { initTheme, initThemeToggle } from './theme.js';

/* ===================================
   État de l'application
   =================================== */

let currentPokemon = null;
let isLoading = false;

/* ===================================
   Initialisation
   =================================== */

/**
 * Initialise l'application au chargement
 */
async function init() {
    console.log('🎮 Initialisation de PokéCatch...');
    
    // Initialiser le thème
    initTheme();
    initThemeToggle();
    
    // Initialiser les notifications
    await initNotifications();
    
    // Initialiser les événements des modales
    initModalEvents();
    
    // Initialiser les événements des boutons
    initButtonEvents();
    
    // Mettre à jour l'interface
    updateStats();
    updateTeamCount();
    
    // Charger le premier Pokémon
    await loadNewPokemon();
    
    // Enregistrer le Service Worker
    registerServiceWorker();
    
    console.log('✅ PokéCatch prêt !');
}

/**
 * Initialise les événements des boutons
 */
function initButtonEvents() {
    const catchBtn = document.getElementById('catch-btn');
    const fleeBtn = document.getElementById('flee-btn');
    
    catchBtn.addEventListener('click', handleCatchAttempt);
    fleeBtn.addEventListener('click', handleFlee);
}

/* ===================================
   Gestion des Pokémon
   =================================== */

/**
 * Charge un nouveau Pokémon
 */
async function loadNewPokemon() {
    if (isLoading) return;
    
    isLoading = true;
    setCatchButtonEnabled(false);
    setFleeButtonEnabled(false);
    hideMessage();
    
    try {
        // Récupérer un Pokémon aléatoire
        currentPokemon = await getRandomPokemon();
        
        // Incrémenter les rencontres
        incrementStat('encounters');
        
        // Ajouter au Pokédex
        addToPokedex(currentPokemon);
        
        // Afficher le Pokémon
        displayPokemon(currentPokemon);
        
        // Démarrer la rencontre
        startEncounter(currentPokemon);
        updateAttempts(CAPTURE_CONFIG.MAX_ATTEMPTS);
        
        // Notification pour Shiny
        if (currentPokemon.isShiny && !areNotificationsDisabled()) {
            await notifyShinyEncounter(currentPokemon);
            incrementStat('shiniesFound');
        }
        
        // Activer les boutons
        setCatchButtonEnabled(true);
        setFleeButtonEnabled(true);
        
    } catch (error) {
        console.error('Erreur lors du chargement du Pokémon:', error);
        showMessage('Erreur de connexion. Vérifiez votre connexion internet.', 'error', 5000);
        
        // Réessayer après 3 secondes
        setTimeout(loadNewPokemon, 3000);
    } finally {
        isLoading = false;
    }
}

/* ===================================
   Gestion de la capture
   =================================== */

/**
 * Gère une tentative de capture
 */
async function handleCatchAttempt() {
    if (isLoading || !currentPokemon) return;
    
    // Vérifier si l'équipe est pleine AVANT la capture
    if (isTeamFull()) {
        showMessage('⚠️ Équipe pleine ! Libérez un Pokémon avant de capturer.', 'error', 5000);
        if (!areNotificationsDisabled()) {
            await notifyTeamFull();
        }
        return;
    }
    
    setCatchButtonEnabled(false);
    setFleeButtonEnabled(false);
    incrementStat('totalAttempts');
    
    // Animation de lancement
    const catchBtn = document.getElementById('catch-btn');
    shake(catchBtn);
    
    // Attendre un peu pour l'effet
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Tenter la capture
    const result = attemptCapture();
    
    // Animation de capture
    await playCaptureAnimation(result.success);
    
    if (result.success) {
        // Capture réussie !
        handleCaptureSuccess(result.pokemon);
    } else {
        // Capture ratée
        handleCaptureFailure(result);
    }
}

/**
 * Gère une capture réussie
 * @param {Object} pokemon
 */
async function handleCaptureSuccess(pokemon) {
    // Ajouter à l'équipe
    const added = addToTeam(pokemon);
    
    if (added) {
        // Stats
        incrementStat('captured');
        
        // Message de succès
        const message = pokemon.isShiny 
            ? `✨ INCROYABLE ! ${capitalize(pokemon.name)} Shiny capturé ! ✨`
            : `🎉 Bravo ! ${capitalize(pokemon.name)} a été capturé !`;
        
        showMessage(message, 'success', 3000);
        
        // Notification
        if (!areNotificationsDisabled()) {
            // Demander la permission si pas encore fait
            const hasPermission = await requestNotificationPermission();
            if (hasPermission) {
                await notifyCaptureSuccess(pokemon);
            }
        }
        
        // Mettre à jour l'interface
        updateTeamCount();
        updateStats();
        
        // IMPORTANT : Réinitialiser l'état avant de charger le nouveau
        currentPokemon = null;
        isLoading = false;
        
        // Charger un nouveau Pokémon après 2 secondes
        setTimeout(async () => {
            await loadNewPokemon();
        }, 2000);
    } else {
        showMessage('Erreur lors de l\'ajout à l\'équipe', 'error');
        setCatchButtonEnabled(true);
        setFleeButtonEnabled(true);
    }
}

/**
 * Gère un échec de capture
 * @param {Object} result
 */
async function handleCaptureFailure(result) {
    if (result.fled) {
        // Le Pokémon a fui (3 échecs)
        incrementStat('failed');
        showMessage(result.message, 'error', 3000);
        updateStats();
        
        // IMPORTANT : Réinitialiser l'état
        currentPokemon = null;
        isLoading = false;
        
        // Charger un nouveau Pokémon
        setTimeout(async () => {
            await loadNewPokemon();
        }, 2000);
    } else {
        // Encore des tentatives
        showMessage(result.message, 'info', 2000);
        updateAttempts(result.attemptsLeft);
        
        // Réactiver les boutons
        setCatchButtonEnabled(true);
        setFleeButtonEnabled(true);
    }
}

/* ===================================
   Gestion de la fuite
   =================================== */

/**
 * Gère la fuite du combat
 */
async function handleFlee() {
    if (isLoading) return;
    
    const result = flee();
    
    if (result.success) {
        incrementStat('fled');
        showMessage('💨 Vous avez fui le combat.', 'info', 2000);
        updateStats();
        
        // IMPORTANT : Réinitialiser l'état
        currentPokemon = null;
        isLoading = false;
        
        // Charger un nouveau Pokémon
        setTimeout(async () => {
            await loadNewPokemon();
        }, 1500);
    }
}

/* ===================================
   Service Worker
   =================================== */

/**
 * Enregistre le Service Worker
 */
async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
        console.warn('Les Service Workers ne sont pas supportés');
        return;
    }
    
    try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');
        console.log('✅ Service Worker enregistré:', registration.scope);
        
        // Écouter les mises à jour
        registration.addEventListener('updatefound', () => {
            console.log('🔄 Mise à jour du Service Worker disponible');
            const newWorker = registration.installing;
            
            newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    // Nouvelle version disponible
                    showUpdateNotification();
                }
            });
        });
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'enregistrement du Service Worker:', error);
    }
}

/**
 * Affiche une notification de mise à jour
 */
function showUpdateNotification() {
    const message = document.createElement('div');
    message.className = 'update-notification';
    message.innerHTML = `
        <p>🔄 Une nouvelle version est disponible !</p>
        <button id="reload-btn" class="btn btn-primary btn-sm">Recharger</button>
    `;
    message.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--pokecatch-color-primary);
        color: white;
        padding: 1rem;
        border-radius: var(--pokecatch-radius-md);
        box-shadow: 0 4px 12px var(--pokecatch-color-shadow);
        z-index: 10000;
        display: flex;
        gap: 1rem;
        align-items: center;
    `;
    
    document.body.appendChild(message);
    
    document.getElementById('reload-btn').addEventListener('click', () => {
        window.location.reload();
    });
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

/* ===================================
   Lancement de l'app
   =================================== */

// Attendre que le DOM soit chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Log de debug
console.log('📊 Configuration:', CAPTURE_CONFIG);