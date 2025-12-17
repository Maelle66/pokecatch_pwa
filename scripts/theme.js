/* ===================================
   Theme - PokéCatch
   Gestion du mode sombre
   =================================== */

import { getTheme, saveTheme } from './storage.js';

let currentTheme = 'light';

/**
 * Initialise le thème au chargement
 */
export function initTheme() {
    // Récupérer la préférence sauvegardée
    currentTheme = getTheme();
    
    // Si pas de préférence, détecter la préférence système
    if (!currentTheme || (currentTheme !== 'light' && currentTheme !== 'dark')) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        currentTheme = prefersDark ? 'dark' : 'light';
    }
    
    // Appliquer le thème
    applyTheme(currentTheme);
    
    // Écouter les changements de préférence système
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        // Ne changer automatiquement que si l'utilisateur n'a pas de préférence sauvegardée
        if (!getTheme()) {
            currentTheme = e.matches ? 'dark' : 'light';
            applyTheme(currentTheme);
        }
    });
}

/**
 * Applique un thème
 * @param {string} theme - 'light' ou 'dark'
 */
function applyTheme(theme) {
    const html = document.documentElement;
    
    if (theme === 'dark') {
        html.setAttribute('data-theme', 'dark');
    } else {
        html.removeAttribute('data-theme');
    }
    
    // Mettre à jour l'icône du bouton
    updateThemeIcon(theme);
    
    // Mettre à jour la meta theme-color
    updateThemeColor(theme);
}

/**
 * Toggle le thème
 */
export function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Sauvegarder la préférence
    saveTheme(currentTheme);
    
    // Appliquer le nouveau thème
    applyTheme(currentTheme);
    
    // Animation de rotation sur l'icône
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.classList.add('rotating');
        setTimeout(() => {
            themeIcon.classList.remove('rotating');
        }, 500);
    }
    
    return currentTheme;
}

/**
 * Met à jour l'icône du bouton de thème
 * @param {string} theme
 */
function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('.theme-icon');
    if (!themeIcon) return;
    
    if (theme === 'dark') {
        themeIcon.textContent = '☀️';
        themeIcon.setAttribute('aria-label', 'Mode clair');
    } else {
        themeIcon.textContent = '🌙';
        themeIcon.setAttribute('aria-label', 'Mode sombre');
    }
}

/**
 * Met à jour la couleur de la barre d'adresse
 * @param {string} theme
 */
function updateThemeColor(theme) {
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    
    if (!metaThemeColor) {
        metaThemeColor = document.createElement('meta');
        metaThemeColor.name = 'theme-color';
        document.head.appendChild(metaThemeColor);
    }
    
    // Couleur adaptée au thème
    metaThemeColor.content = theme === 'dark' ? '#1E1E1E' : '#EF5350';
}

/**
 * Obtient le thème actuel
 * @returns {string} 'light' ou 'dark'
 */
export function getCurrentTheme() {
    return currentTheme;
}

/**
 * Définit le thème
 * @param {string} theme - 'light' ou 'dark'
 */
export function setTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') {
        console.error('Thème invalide. Utilisez "light" ou "dark".');
        return;
    }
    
    currentTheme = theme;
    saveTheme(theme);
    applyTheme(theme);
}

/**
 * Initialise le bouton de toggle
 */
export function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    
    if (!themeToggle) {
        console.error('Bouton de toggle de thème introuvable');
        return;
    }
    
    themeToggle.addEventListener('click', () => {
        toggleTheme();
    });
}

/**
 * Vérifie si le mode sombre est préféré par le système
 * @returns {boolean}
 */
export function systemPrefersDark() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}