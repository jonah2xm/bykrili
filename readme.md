**VÉLO & SCOOTER SHOP**

Système de Gestion Intégré

Product Requirements Document (PRD)

  ----------------- -----------------------------------------------------
  **Version**       1.0 --- Draft Initial

  **Date**          Juin 2026

  **Type de         Application Web --- Gestion de Boutique
  projet**          (Mobile-First)

  **Langue          Français
  interface**       

  **Statut**        **En attente de validation**
  ----------------- -----------------------------------------------------

> **1. Résumé Exécutif**

Ce document décrit les exigences fonctionnelles et techniques du système
de gestion intégré destiné à une boutique spécialisée dans la vente et
la location de vélos, scooters, pièces détachées, et la prestation de
services de réparation. Le système est entièrement interne --- sans
portail client public --- et conçu pour être utilisé sur téléphone
mobile par le propriétaire / administrateur.

+-----------------------------------------------------------------------+
| 🎯 Objectif principal : Centraliser en une seule application web      |
| toutes les opérations quotidiennes de la boutique : caisse,           |
| inventaire, location à l\'heure, réparations, fournisseurs et         |
| reporting financier.                                                  |
|                                                                       |
| 📱 Plateforme cible : Application web mobile-first, accessible depuis |
| un navigateur sur smartphone.                                         |
|                                                                       |
| 👤 Utilisateur unique initial : Propriétaire / Administrateur de la   |
| boutique.                                                             |
|                                                                       |
| 🇫🇷 Langue : Interface entièrement en français.                        |
+-----------------------------------------------------------------------+

> **2. Contexte & Problématique**

**2.1 Contexte métier**

La boutique commercialise plusieurs catégories de produits et services :

-   Vente de vélos (neufs et/ou d\'occasion)

-   Vente de scooters / e-scooters

-   Vente de pièces détachées et accessoires

-   Services de réparation (mécanique vélo & scooter)

-   Location à l\'heure de vélos et scooters

**2.2 Problèmes actuels**

Sans système centralisé, le propriétaire fait face à :

-   Suivi de stock manuel, risque de ruptures non détectées

-   Absence de traçabilité des locations (client, durée, montant)

-   Gestion des réparations sur papier ou mémorielle

-   Reporting financier inexistant ou manuel (Excel/papier)

-   Difficulté à suivre les commandes fournisseurs

> **3. Objectifs du Projet**

  ----------------------------------- -----------------------------------
  **Objectif**                        **Indicateur de succès**

  Réduire le temps de caisse (POS)    Transaction \< 60 secondes

  Éliminer les ruptures de stock      Alertes automatiques déclenchées
  surprises                           avant 0 unité

  Tracer toutes les locations à       0 location non enregistrée
  l\'heure                            

  Fournir un tableau de bord          Récapitulatif généré en \< 3
  financier quotidien                 secondes

  Suivre le statut des réparations    Historique consultable par
                                      client/date
  ----------------------------------- -----------------------------------

> **4. Utilisateurs & Rôles**

+-----------------------------------------------------------------------+
| Phase 1 --- Utilisateur unique : Le propriétaire / administrateur     |
| dispose d\'un accès total à toutes les fonctionnalités du système.    |
|                                                                       |
| Phase 2 (évolution future) : Possibilité d\'ajouter des comptes       |
| employés avec permissions restreintes (caisse uniquement, lecture     |
| seule, etc.).                                                         |
+-----------------------------------------------------------------------+

  ----------------- -------------------------- --------------------------
  **Rôle**          **Responsabilités**        **Accès système**

  Administrateur /  Toutes les opérations      Accès complet à tous les
  Propriétaire      boutique                   modules

  Employé (futur)   Caisse, location,          Accès restreint selon
                    réparations                permission
  ----------------- -------------------------- --------------------------

> **5. Exigences Fonctionnelles**

**5.1 Module Caisse / Point de Vente (POS)**

Le module POS est le cœur opérationnel quotidien. Il doit permettre de
créer et finaliser une vente rapidement depuis un smartphone.

  -------- -------------------------------------------- -------------- -------------
  **ID**   **Fonctionnalité**                           **Priorité**   **Notes**

  POS-01   Créer une vente avec un ou plusieurs         **Must Have**  Recherche par
           articles                                                    nom ou
                                                                       code-barres

  POS-02   Appliquer une remise en % ou montant fixe    **Should       Par article
                                                        Have**         ou sur total

  POS-03   Sélectionner le mode de paiement : espèces   **Must Have**  Différencié
           ou carte                                                    dans les
                                                                       rapports

  POS-04   Calculer le rendu-monnaie automatiquement    **Must Have**  Pour paiement
                                                                       en espèces

  POS-05   Générer et imprimer un reçu de vente         **Should       Format
                                                        Have**         thermique ou
                                                                       PDF

  POS-06   Associer une vente à un client (optionnel)   **Nice to      Lien avec
                                                        Have**         module CRM
                                                                       futur

  POS-07   Annuler / rembourser une transaction         **Must Have**  Avec motif
                                                                       obligatoire
  -------- -------------------------------------------- -------------- -------------

**5.2 Module Inventaire & Stock**

Gestion des articles disponibles à la vente, avec distinction entre les
produits vendables et la flotte de location.

  -------- -------------------------------------------- -------------- --------------
  **ID**   **Fonctionnalité**                           **Priorité**   **Notes**

  INV-01   Ajouter / modifier / archiver un article     **Must Have**  Nom,
                                                                       catégorie,
                                                                       prix, stock

  INV-02   Catégoriser les articles (vélos, scooters,   **Must Have**  Filtre et
           pièces, accessoires)                                        recherche par
                                                                       catégorie

  INV-03   Définir un seuil d\'alerte de stock bas      **Must Have**  Notification
                                                                       visible sur
                                                                       dashboard

  INV-04   Décrémenter le stock automatiquement après   **Must Have**  Liaison
           chaque vente                                                directe avec
                                                                       POS

  INV-05   Ajustement manuel du stock (entrée           **Must Have**  Avec motif et
           fournisseur, perte)                                         date

  INV-06   Distinguer flotte de location vs articles à  **Must Have**  Un même modèle
           vendre                                                      peut être dans
                                                                       les deux

  INV-07   Suivre l\'état de chaque engin louable (bon  **Must Have**  Statut mis à
           / endommagé / en réparation)                                jour
                                                                       manuellement

  INV-08   Rapport de valorisation du stock             **Should       Quantité ×
                                                        Have**         prix d\'achat
  -------- -------------------------------------------- -------------- --------------

**5.3 Module Location à l\'Heure**

La location est un flux métier clé. Chaque session de location doit être
tracée avec l\'identité du client, la durée exacte et le montant calculé
automatiquement.

  -----------------------------------------------------------------------
  Règle de tarification : Le tarif horaire est défini par catégorie
  d\'engin (ex : vélo standard = 200 DZD/h, e-scooter = 350 DZD/h). Le
  montant est calculé automatiquement à la clôture de la session.

  -----------------------------------------------------------------------

  -------- -------------------------------------------- -------------- --------------
  **ID**   **Fonctionnalité**                           **Priorité**   **Notes**

  LOC-01   Démarrer une session de location (engin,     **Must Have**  Heure =
           client, heure début)                                        timestamp
                                                                       automatique

  LOC-02   Vérifier et saisir la pièce d\'identité du   **Must Have**  Numéro CIN ou
           client                                                      passeport

  LOC-03   Clôturer une session et calculer le montant  **Must Have**  Durée arrondie
           dû                                                          à la 1/2h ou à
                                                                       la minute

  LOC-04   Afficher les engins disponibles à la         **Must Have**  Filtre par
           location en temps réel                                      état :
                                                                       disponible /
                                                                       en location

  LOC-05   Enregistrer le paiement de la location       **Must Have**  Liaison avec
           (espèces / carte)                                           POS

  LOC-06   Consulter l\'historique de toutes les        **Must Have**  Filtrable par
           locations                                                   date, client,
                                                                       engin

  LOC-07   Générer un récapitulatif / reçu de location  **Should       PDF ou
                                                        Have**         affichage
                                                                       écran

  LOC-08   Configurer le tarif horaire par catégorie    **Must Have**  Paramétrable
           d\'engin                                                    dans les
                                                                       réglages
  -------- -------------------------------------------- -------------- --------------

**5.4 Module Réparations**

Suivi simplifié des ordres de réparation. Priorité à la traçabilité du
statut et à la facturation.

  -------- -------------------------------------------- -------------- -------------
  **ID**   **Fonctionnalité**                           **Priorité**   **Notes**

  REP-01   Créer un ordre de réparation (client,        **Must Have**  Numéro
           véhicule, description panne)                                d\'ordre
                                                                       auto-généré

  REP-02   Définir et mettre à jour le statut : En      **Must Have**  Visible sur
           attente / En cours / Terminé                                tableau de
                                                                       bord

  REP-03   Ajouter les pièces utilisées (déduction      **Should       Liaison avec
           automatique du stock)                        Have**         module
                                                                       inventaire

  REP-04   Générer une facture de réparation            **Should       Main
                                                        Have**         d\'œuvre +
                                                                       pièces

  REP-05   Consulter l\'historique des réparations      **Must Have**  Filtrable par
                                                                       statut,
                                                                       client, date
  -------- -------------------------------------------- -------------- -------------

**5.5 Module Fournisseurs & Achats**

Gestion des fournisseurs et des bons de commande pour le
réapprovisionnement du stock.

  -------- -------------------------------------------- -------------- -----------------
  **ID**   **Fonctionnalité**                           **Priorité**   **Notes**

  FOU-01   Gérer le répertoire des fournisseurs (nom,   **Must Have**  Lien avec
           contact, catégorie)                                         produits fournis

  FOU-02   Créer un bon de commande fournisseur         **Must Have**  Articles +
                                                                       quantités + prix
                                                                       unitaire

  FOU-03   Marquer une commande comme reçue (partielle  **Must Have**  Met à jour le
           ou totale)                                                  stock
                                                                       automatiquement

  FOU-04   Historique des commandes par fournisseur     **Should       Filtrable par
                                                        Have**         date et statut

  FOU-05   Calculer le total des achats sur une période **Should       Affiché dans
                                                        Have**         rapport financier
  -------- -------------------------------------------- -------------- -----------------

**5.6 Module Rapports & Tableau de Bord**

Tableau de bord synthétique accessible à l\'ouverture de l\'application,
avec les indicateurs clés du jour et accès aux rapports détaillés.

  -------- -------------------------------------------- -------------- ------------
  **ID**   **Fonctionnalité**                           **Priorité**   **Notes**

  RAP-01   Tableau de bord : chiffre d\'affaires du     **Must Have**  Page
           jour, nb ventes, alertes stock                              d\'accueil
                                                                       de l\'app

  RAP-02   Récapitulatif journalier des ventes (liste + **Must Have**  Export PDF
           total)                                                      possible

  RAP-03   Rapport mensuel des revenus (ventes +        **Must Have**  Graphique et
           locations + réparations)                                    tableau

  RAP-04   Rapport des revenus de location (par engin,  **Must Have**  Filtrable
           par période)                                                par date

  RAP-05   Top produits les plus vendus                 **Must Have**  Par quantité
                                                                       et par CA

  RAP-06   Alertes stock bas centralisées sur le        **Must Have**  Badge rouge
           dashboard                                                   sur l\'icône
                                                                       inventaire
  -------- -------------------------------------------- -------------- ------------

> **6. Exigences Non-Fonctionnelles**

  ---------------- --------------------------- ---------------------------
  **Catégorie**    **Exigence**                **Critère d\'acceptation**

  Performance      Temps de chargement des     \< 2 secondes sur réseau 4G
                   pages                       

  Mobile-First     Interface optimisée pour    Écran 360px à 430px sans
                   smartphone                  défilement horizontal

  Disponibilité    Accès hors-ligne partiel    Mode PWA ou cache local
                   (consultation)              pour les données récentes

  Sécurité         Authentification par mot de Session expirée après 8h
                   passe sécurisé              d\'inactivité

  Sauvegarde       Sauvegarde automatique des  Backup quotidien minimum
                   données                     

  Utilisabilité    Navigation intuitive sans   Utilisable après 1 session
                   formation                   de découverte

  Scalabilité      Ajout futur d\'utilisateurs Architecture
                   / branches                  multi-utilisateurs dès la
                                               base
  ---------------- --------------------------- ---------------------------

> **7. Modèle de Données --- Entités Principales**

Les entités suivantes constituent le cœur du modèle de données de
l\'application :

**7.1 Produit / Article**

-   id, nom, description, catégorie (vélo / scooter / pièce /
    accessoire)

-   prix_vente, prix_achat, quantité_stock, seuil_alerte

-   est_louable (booléen), état_location (disponible / en_location /
    endommagé / en_réparation)

-   fournisseur_id (référence)

**7.2 Client**

-   id, nom, prénom, numéro_cin_ou_passeport, téléphone

-   historique_locations\[\], historique_réparations\[\]

**7.3 Session de Location**

-   id, engin_id, client_id, heure_début, heure_fin

-   tarif_horaire_appliqué, durée_minutes, montant_total, statut
    (en_cours / clôturé)

-   mode_paiement, payé (booléen)

**7.4 Vente (POS)**

-   id, date, lignes_vente\[\] (article_id, quantité, prix_unitaire,
    remise)

-   total_ht, remise_globale, total_final, mode_paiement

-   montant_reçu, rendu_monnaie, annulée (booléen), motif_annulation

**7.5 Ordre de Réparation**

-   id, numéro_ordre, client_id, description_véhicule, description_panne

-   statut (en_attente / en_cours / terminé), date_entrée, date_sortie

-   pièces_utilisées\[\] (article_id, quantité), main_oeuvre_montant,
    total_facturé

**7.6 Fournisseur & Bon de Commande**

-   Fournisseur : id, nom, téléphone, email, catégories_produits

-   BonCommande : id, fournisseur_id, date, lignes_commande\[\], statut
    (en_attente / reçu_partiel / reçu_total)

> **8. Lignes Directrices UX / Navigation**

  -----------------------------------------------------------------------
  Principe directeur : L\'application est utilisée debout, une main
  occupée --- les actions critiques doivent être accessibles en 1 ou 2
  taps depuis n\'importe quel écran.

  -----------------------------------------------------------------------

**8.1 Structure de Navigation**

Navigation principale via une barre d\'onglets fixe en bas de l\'écran
(Bottom Navigation Bar) --- standard mobile :

  ------------- ------------------ ----------------------------------------
  **Onglet**    **Icône suggérée** **Contenu**

  Accueil       🏠 Dashboard       KPIs du jour, alertes stock, locations
                                   en cours

  Caisse        🛒 POS             Nouvelle vente, liste des ventes du jour

  Location      🔑 Clé / Vélo      Démarrer une location, engins
                                   disponibles, sessions actives

  Réparations   🔧 Clé anglaise    Ordres en cours, créer un ordre

  Inventaire    📦 Boîte           Stock, alertes, mouvements

  Menu          ☰ Hamburger        Fournisseurs, rapports, réglages, tarifs
                                   location
  ------------- ------------------ ----------------------------------------

**8.2 Règles UX Critiques**

-   Tous les boutons d\'action primaires ≥ 48px de hauteur (zone de tap
    confortable)

-   Aucune action destructive (annulation, suppression) sans
    confirmation en 2 étapes

-   Les formulaires longs divisés en étapes (wizard) pour éviter le
    défilement excessif

-   Toutes les listes avec recherche et filtre rapide en haut de page

-   Indicateur de chargement visible pour toute opération \> 500ms

-   Mode sombre supporté (optionnel, phase 2)

> **9. Stack Technique Recommandé**

  ------------------ ----------------------- ------------------------------
  **Couche**         **Technologie           **Justification**
                     proposée**              

  Frontend           React / Next.js         Mobile-first, PWA natif,
                                             grande communauté

  UI Framework       Tailwind CSS +          Composants accessibles,
                     shadcn/ui               responsive par défaut

  Backend / API      Node.js + Express ou    Cohérence JS full-stack,
                     Next.js API Routes      déploiement simple

  Base de données    PostgreSQL (ou SQLite   Relationnel adapté aux
                     pour MVP)               relations
                                             stock/ventes/locations

  ORM                Prisma                  Schéma typé, migrations
                                             automatiques

  Authentification   NextAuth.js ou JWT      Session sécurisée, extensible
                     maison                  multi-user

  Hébergement        Vercel / VPS local      VPS local préféré pour faible
                                             latence sans internet stable

  Impression         PDF via react-pdf ou    Reçus de caisse et de location
                     imprimante thermique    
                     ESC/POS                 
  ------------------ ----------------------- ------------------------------

> **10. Plan de Livraison --- Phases**

  -----------------------------------------------------------------------
  Approche recommandée : Livraison par phases pour permettre une
  utilisation rapide de l\'essentiel et collecter du feedback réel avant
  de construire les fonctionnalités avancées.

  -----------------------------------------------------------------------

**Phase 1 --- MVP Opérationnel (6-8 semaines)**

Objectif : L\'application est utilisable quotidiennement pour les
opérations essentielles.

-   Authentification administrateur

-   Module Inventaire : ajout articles, stock, alertes

-   Module Caisse POS : vente espèces/carte, rendu-monnaie

-   Module Location : démarrer/clôturer session, calcul montant,
    vérification ID

-   Tableau de bord : CA jour, alertes stock, sessions actives

**Phase 2 --- Complétude Fonctionnelle (4-6 semaines)**

Objectif : Couvrir tous les modules définis dans ce PRD.

-   Module Réparations complet

-   Module Fournisseurs & Bons de commande

-   Rapports détaillés : mensuel, location, top produits

-   Génération de reçus PDF

-   Ajustements stock manuels avec historique

**Phase 3 --- Optimisation & Extensions (à définir)**

Objectif : Amélioration de l\'expérience et nouvelles fonctionnalités
selon les besoins.

-   Comptes employés avec rôles et permissions

-   Mode hors-ligne (PWA avec synchronisation)

-   Module client (CRM léger, fidélisation)

-   Intégration paiement BaridiMob / CCP

-   Multi-boutiques / branches

> **11. Risques & Contraintes**

  ---------------------- ------------- ----------------------------------
  **Risque**             **Niveau**    **Mitigation**

  Connexion internet     **Élevé**     Hébergement VPS local + mode PWA
  instable en boutique                 offline

  Perte de données       **Élevé**     Backup quotidien automatique sur
  (panne serveur)                      stockage externe

  Adoption difficile par **Moyen**     UX mobile-first, session de
  l\'utilisateur                       formation initiale incluse

  Scope creep (ajout     **Moyen**     Priorisation stricte
  continu de                           Must/Should/Nice, phases figées
  fonctionnalités)                     

  Incompatibilité        **Faible**    Reçu PDF comme alternative
  imprimante thermique                 principale
  ---------------------- ------------- ----------------------------------

> **12. Questions Ouvertes**

  -----------------------------------------------------------------------
  Ces points nécessitent une décision avant le démarrage du
  développement.

  -----------------------------------------------------------------------

1.  Arrondi de la durée de location : à la minute exacte ou par tranches
    de 30 minutes ?

2.  Gestion d\'un dépôt de garantie (caution) pour les locations :
    montant fixe ou variable par engin ?

3.  Numérotation des ordres de réparation : format souhaité ? (ex :
    REP-2026-001)

4.  Les réparations concernent-elles aussi les véhicules apportés par
    des clients externes (pas achetés en boutique) ?

5.  Le système doit-il gérer la TVA sur les ventes et factures ?

6.  Hébergement : serveur local (NAS / mini-PC en boutique) ou cloud
    (Algérie Telecom, hébergeur tiers) ?

> **13. Glossaire**

  ------------------- ---------------------------------------------------
  **Terme**           **Définition**

  POS                 Point of Sale --- système de caisse permettant
                      d\'enregistrer les ventes

  Flotte              Ensemble des engins (vélos, scooters) disponibles à
                      la location

  Seuil d\'alerte     Quantité minimale en stock déclenchant une
                      notification de réapprovisionnement

  Ordre de réparation Document interne traçant une demande de réparation
                      de A à Z

  Must Have           Fonctionnalité indispensable --- le produit est
                      inutilisable sans elle

  Should Have         Fonctionnalité importante mais non bloquante pour
                      le lancement

  Nice to Have        Fonctionnalité appréciée mais reportable à une
                      phase ultérieure

  PWA                 Progressive Web App --- application web installable
                      sur l\'écran d\'accueil, fonctionnant hors-ligne

  MVP                 Minimum Viable Product --- version minimale mais
                      fonctionnelle du produit
  ------------------- ---------------------------------------------------

*─── Fin du document PRD v1.0 ───*

*Document confidentiel --- usage interne uniquement*