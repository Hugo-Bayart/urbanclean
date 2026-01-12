# Uberclean

Application mobile-first de mise en relation entre particuliers et prestataires de nettoyage, avec un design inspiré d'Uber.

## 🚀 Stack technique

- **Build** : Vite
- **Front** : React + TypeScript
- **Style** : Tailwind CSS (mobile-first)
- **Router** : React Router v6
- **State** : Zustand
- **Icônes** : lucide-react
- **Police** : Inter (via Google Fonts)

## 📦 Installation

```bash
# Installer les dépendances
npm install
# ou
pnpm install
# ou
yarn install
```

## 🛠️ Scripts disponibles

```bash
# Lancer le serveur de développement
npm run dev

# Build de production
npm run build

# Preview du build de production
npm run preview

# Linting
npm run lint
```

## 📁 Structure du projet

```
UC_final/
├── src/
│   ├── main.tsx                 # Point d'entrée de l'application
│   ├── App.tsx                  # Composant principal avec routing
│   ├── routes/
│   │   ├── client.tsx           # Page espace client
│   │   └── provider.tsx         # Page espace prestataire (protégée)
│   ├── components/
│   │   ├── TopSwitch.tsx        # Barre de sélection sticky Client/Prestataire
│   │   ├── Guard.tsx            # Protection de routes par rôle
│   │   ├── Button.tsx           # Composant bouton réutilisable
│   │   └── Card.tsx             # Composant carte réutilisable
│   ├── store/
│   │   └── auth.ts              # Store Zustand pour l'authentification
│   ├── styles/
│   │   └── globals.css          # Styles globaux et Tailwind
│   └── lib/
│       └── cn.ts                # Helper pour merger les classes CSS
├── public/
│   └── logo.svg                 # Logo Uberclean
├── index.html                   # Template HTML avec Inter font
├── tailwind.config.ts           # Configuration Tailwind (thème Uber-like)
├── postcss.config.js            # Configuration PostCSS
├── vite.config.ts               # Configuration Vite
└── tsconfig.json                # Configuration TypeScript
```

## 🎨 Design system

### Couleurs
- **Fond** : `#111111` (quasi noir)
- **Texte** : `#FFFFFF` (blanc)
- **Cards** : `#2A2A2A` / `#3A3A3A` (gris)
- **Accent** : `#0A84FF` (bleu sobre)

### Composants
- Coins arrondis : `rounded-2xl`
- Ombres douces
- Zones tactiles minimum 44px
- Transitions fluides

## 🧭 Navigation

L'application propose deux espaces accessibles via une barre de sélection en haut :

1. **Client** (`/client`) : Espace pour les utilisateurs cherchant des services
2. **Prestataire** (`/provider`) : Espace pro pour les prestataires (accès restreint)

### Protection des routes

La page Prestataire est protégée par le composant `Guard`. Si l'utilisateur n'a pas le rôle `provider`, il est automatiquement redirigé vers `/client`.

## 🔐 Gestion des utilisateurs et accès développeur

### Utilisateur par défaut
L'application démarre avec un utilisateur client nommé "Alex" par défaut.

### Mode Développeur (Dev Mode)

Pour accéder aux pages Prestataire sans compte pro (utile pendant le développement) :

**Méthode 1 : Via l'URL**
```
http://localhost:5175/?dev=1
```
Ajouter `?dev=1` à l'URL active automatiquement le mode développeur.

**Méthode 2 : Bouton Dev (en local uniquement)**
En mode développement, un bouton flottant avec une icône `</>` apparaît en bas à droite. Cliquez dessus pour activer/désactiver le mode dev.

**Méthode 3 : Console du navigateur**
```javascript
// Activer le mode dev
useAuthStore.getState().toggleDevMode(true);

// Désactiver le mode dev
useAuthStore.getState().toggleDevMode(false);
```

### Changement de rôle/nom utilisateur

```javascript
// Se connecter en tant que client avec un nom personnalisé
useAuthStore.getState().loginAsClient('Marie');

// Se connecter en tant que prestataire
useAuthStore.getState().loginAsProvider('Jean Pro');

// Se déconnecter (revient à Invité)
useAuthStore.getState().logout();
```

### Indicateur visuel du mode dev
Quand le mode dev est activé, un bandeau jaune "🚧 DEV VIEW - Mode développeur activé" apparaît en haut des pages Prestataire.

## 🎯 Fonctionnalités actuelles

### Interface & Navigation
✅ Onglets type navigateur compacts (TopTabs)  
✅ Header personnalisé avec logo + nom utilisateur (pages Client)  
✅ Header spécifique Prestataire avec icône briefcase  
✅ Bottom navigation (Compte / Réglages)  
✅ Layouts séparés pour Client et Prestataire (zéro effet croisé)  

### Pages Client
✅ Home avec "Lavages en cours" (mock de 3 lavages)  
✅ Page de recherche avec "Services populaires"  
✅ Navigation fluide entre les pages  

### Pages Prestataire
✅ Home avec carte "Planning lavage" cliquable  
✅ Page Planning avec liste de rendez-vous (mock)  
✅ Protection par rôle avec mode développeur  

### Système d'authentification
✅ Store Zustand avec gestion des rôles  
✅ Mode développeur pour accès sans compte pro  
✅ Noms d'utilisateur personnalisables  

### Autres
✅ Pages Compte et Réglages (placeholders)  
✅ Design mobile-first avec thème Uber-like  
✅ Composants réutilisables (Button, Card, Header, Guards)  

⏳ **Pas encore implémenté** : recherche de services réelle, réservations, paiements, messagerie, etc.

## 📱 Responsive et accessibilité

- Design mobile-first (max-w-sm, optimisé pour smartphone)
- Safe area pour iOS (env(safe-area-inset))
- Focus styles visibles pour l'accessibilité
- Zones tactiles minimum 44px de haut
- Attributs ARIA appropriés

## 🚧 Prochaines étapes

Cette structure est prête pour accueillir les fonctionnalités métier :
- Recherche et filtres de services
- Système de réservation
- Profils utilisateurs et prestataires
- Messagerie
- Paiements
- Avis et notations

## 📄 Licence

Projet privé - Tous droits réservés © 2025 Uberclean

---

**Note** : Ce projet est une structure de base sans backend. L'authentification est simulée côté client via Zustand.
