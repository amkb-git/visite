# Visite Terrain Pro 🏢

Application de gestion des visites terrain pour le suivi des logements et des résidents.

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)
![Firebase](https://img.shields.io/badge/Firebase-12.8-FFCA28?logo=firebase)
![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite)

## Fonctionnalités

- 🔐 **Authentification** - Connexion par email/mot de passe ou Google
- 🏠 **Gestion des immeubles** - Ajout et recherche d'adresses
- 👥 **Gestion d'équipe** - Membres avec rôles (Admin, Éditeur, Lecteur)
- 📝 **Suivi des visites** - Présent/Absent avec commentaires
- 📊 **Historique** - Timeline et vue par adresse
- 🔄 **Temps réel** - Synchronisation Firebase en direct

## Installation locale

```bash
# Cloner le repo
git clone https://github.com/amkb-git/visite.git
cd visite

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos clés Firebase

# Lancer en développement
npm run dev
```

## Variables d'environnement

Créez un fichier `.env` à la racine du projet :

```env
VITE_FIREBASE_API_KEY=votre_api_key
VITE_FIREBASE_AUTH_DOMAIN=votre_projet.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=votre_projet
VITE_FIREBASE_STORAGE_BUCKET=votre_projet.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=votre_sender_id
VITE_FIREBASE_APP_ID=votre_app_id
VITE_FIREBASE_MEASUREMENT_ID=votre_measurement_id
```

## Déploiement

Le déploiement est automatique via GitHub Actions sur la branche `main`.

🔗 **URL de production** : https://amkb-git.github.io/visite/

## Technologies

- **Frontend** : React 19, Framer Motion, Lucide Icons
- **Styling** : Tailwind CSS 4
- **Backend** : Firebase (Auth + Firestore)
- **Build** : Vite 7
- **Hosting** : GitHub Pages

## Licence

MIT
