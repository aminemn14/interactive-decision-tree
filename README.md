# Interactive Decision Tree

Visualisation de hiérarchies projet en **Tree View** et **Whiteboard** à partir de deux CSV : `nodes.csv` et `relationships.csv`.

## Sommaire

- [Aperçu](#aperçu)
- [Démarrage rapide](#démarrage-rapide)
- [Chargement des données](#chargement-des-données)
- [Fonctionnalités](#fonctionnalités)
- [Dépannage](#dépannage)
- [Scalabilité & optimisation](#scalabilité--optimisation)
- [Lancement du projet](#lancement-du-projet)
- [URLs de test](#urls-de-test)

---

## Aperçu

L’app parse deux CSV (`nodes.csv`, `relationships.csv`) puis affiche:

- **Tree View** pour une lecture hiérarchique.
- **Whiteboard View** pour une organisation spatiale des features, user stories et tâches.

État géré avec **Zustand** pour des mises à jour instantanées.

---

## Démarrage rapide

A. **Démo intégrée**

1. Ouvrir la sidebar → **Quick Actions**
2. Cliquer **Load Demo (/public)**

B. **Charger depuis des URLs**  
Renseigner des URLs publiques terminant par `.csv`.

C. **Import local**  
Cliquer **Import CSV (Local)** puis sélectionner `nodes.csv` et `relationships.csv`.

---

## Chargement des données

- **Demo** : charge depuis `/public`.
- **URLs** : accepte toute URL publique finissant par `.csv`.
- **Local** : via `Object URLs`, aucun serveur requis.

---

## Fonctionnalités

- Tree View avec structure hiérarchique et **drag-and-drop**.
- Whiteboard View pour organiser **nœuds** et **relations**.
- Recherche + filtres par **type** et **statut**.
- **CRUD** des nœuds avec réactivité instantanée.
- Import/Export **CSV**.
- UI responsive avec **dark mode**.

---

## Dépannage

- Si le chargement échoue, préférer des URLs d’origine finissant par `.csv`.
- Vérifier **DevTools → Network**.
- Désactiver le CDN ou configurer correctement **CORS** sur DigitalOcean Spaces.

---

## Scalabilité & optimisation

- Rendu **virtualisé** pour gros jeux de données.
- Accès en **O(1)** via Maps.
- **Mises à jour incrémentales** de l’arbre.
- **Lazy loading** pour les profondeurs élevées.
- Parsing CSV en **Web Workers** (prévu).
- **Optimisations possibles** : synchronisation temps réel via WebSocket, pagination, filtrage serveur et mémoïsation.

---

## Lancement du projet

Prérequis: Node.js LTS.

```bash
# Installer les dépendances
npm install

# Lancer le serveur de dev
npm run dev
```

Par défaut, l’app démarre sur http://localhost:3000.

URLs de test

nodes.csv → https://amine-moumen.lon1.digitaloceanspaces.com/utils/nodes.csv
relationships.csv → https://amine-moumen.lon1.digitaloceanspaces.com/utils/relationships.csv
