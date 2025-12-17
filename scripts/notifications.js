/* ===================================
   Notifications - PokéCatch
   Notifications push natives
   =================================== */

let notificationPermission = 'default';

/**
 * Initialise les notifications
 */
export async function initNotifications() {
    if (!('Notification' in window)) {
        console.warn('Les notifications ne sont pas supportées par ce navigateur');
        return false;
    }
    
    notificationPermission = Notification.permission;
    
    // Ne pas demander la permission au premier chargement
    // L'utilisateur doit interagir d'abord
    return notificationPermission === 'granted';
}

/**
 * Demande la permission pour les notifications
 * @returns {Promise<boolean>} true si accordée
 */
export async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.warn('Les notifications ne sont pas supportées');
        return false;
    }
    
    if (notificationPermission === 'granted') {
        return true;
    }
    
    try {
        const permission = await Notification.requestPermission();
        notificationPermission = permission;
        return permission === 'granted';
    } catch (error) {
        console.error('Erreur lors de la demande de permission:', error);
        return false;
    }
}

/**
 * Envoie une notification de capture réussie
 * @param {Object} pokemon - Pokémon capturé
 */
export async function notifyCaptureSuccess(pokemon) {
    if (notificationPermission !== 'granted') {
        return;
    }
    
    try {
        const pokemonName = capitalize(pokemon.name);
        
        const notification = new Notification("✨ Capture réussie !", {
            body: `${pokemonName} a rejoint votre équipe !`,
            icon: pokemon.sprite,
            badge: '/icons/icon-192x192.png',
            tag: 'capture-success',
            requireInteraction: false,
            silent: false
        });
        
        // Fermer automatiquement après 5 secondes
        setTimeout(() => notification.close(), 5000);
        
        // Focus sur l'app au clic
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
        
    } catch (error) {
        console.error('Erreur lors de l\'envoi de la notification:', error);
    }
}

/**
 * Envoie une notification spéciale pour un Shiny
 * @param {Object} pokemon - Pokémon Shiny
 */
export async function notifyShinyEncounter(pokemon) {
    if (notificationPermission !== 'granted') {
        return;
    }
    
    try {
        const pokemonName = capitalize(pokemon.name);
        
        const notification = new Notification("🌟 SHINY DÉTECTÉ !", {
            body: `Un ${pokemonName} Shiny sauvage apparaît ! (1/512 chance)`,
            icon: pokemon.sprite,
            badge: '/icons/icon-192x192.png',
            tag: 'shiny-encounter',
            requireInteraction: true, // Reste jusqu'à interaction
            silent: false,
            vibrate: [200, 100, 200] // Vibration mobile
        });
        
        // Son personnalisé (si disponible)
        playNotificationSound();
        
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
        
    } catch (error) {
        console.error('Erreur lors de la notification shiny:', error);
    }
}

/**
 * Envoie une notification quand l'équipe est pleine
 */
export async function notifyTeamFull() {
    if (notificationPermission !== 'granted') {
        return;
    }
    
    try {
        const notification = new Notification("⚠️ Équipe complète", {
            body: "Votre équipe est pleine (6/6). Libérez un Pokémon pour continuer.",
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-192x192.png',
            tag: 'team-full',
            requireInteraction: false
        });
        
        setTimeout(() => notification.close(), 5000);
        
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
        
    } catch (error) {
        console.error('Erreur notification équipe pleine:', error);
    }
}

/**
 * Joue un son de notification
 */
function playNotificationSound() {
    try {
        const audio = new Audio('/assets/sounds/capture.mp3');
        audio.volume = 0.5;
        audio.play().catch(err => {
            console.log('Impossible de jouer le son:', err);
        });
    } catch (error) {
        // Son non disponible, pas grave
        console.log('Son de notification non disponible');
    }
}

/**
 * Vérifie si les notifications sont supportées
 * @returns {boolean}
 */
export function areNotificationsSupported() {
    return 'Notification' in window;
}

/**
 * Obtient le statut actuel de la permission
 * @returns {string} 'granted', 'denied', ou 'default'
 */
export function getNotificationPermission() {
    return notificationPermission;
}

/**
 * Envoie une notification de test
 */
export async function sendTestNotification() {
    if (notificationPermission !== 'granted') {
        const granted = await requestNotificationPermission();
        if (!granted) {
            return false;
        }
    }
    
    try {
        const notification = new Notification("🎮 PokéCatch", {
            body: "Les notifications sont activées !",
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-192x192.png',
            tag: 'test-notification'
        });
        
        setTimeout(() => notification.close(), 3000);
        
        return true;
    } catch (error) {
        console.error('Erreur notification de test:', error);
        return false;
    }
}

/**
 * Désactive les notifications (stocke la préférence)
 */
export function disableNotifications() {
    localStorage.setItem('pokecatch_notifications_disabled', 'true');
}

/**
 * Active les notifications (stocke la préférence)
 */
export function enableNotifications() {
    localStorage.removeItem('pokecatch_notifications_disabled');
}

/**
 * Vérifie si l'utilisateur a désactivé les notifications
 * @returns {boolean}
 */
export function areNotificationsDisabled() {
    return localStorage.getItem('pokecatch_notifications_disabled') === 'true';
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