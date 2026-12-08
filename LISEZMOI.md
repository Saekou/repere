# Findys (find yourself)

Application Android et iPhone (un seul code, dossier `src/`), compilée par GitHub Actions.

## Activer les comptes (une seule fois)
1. Créer un projet sur https://supabase.com (offre gratuite).
2. « SQL Editor » : coller tout `supabase/base.sql`, puis « Run ».
3. « Authentication » > « Sign In / Providers » > « Email » : désactiver « Confirm email »
   pour que l'inscription soit immédiate (les e-mails inclus sont très limités).
4. « Authentication » > « URL Configuration » > « Redirect URLs » : ajouter
   `fr.repere.app://auth` et `fr.repere.app://reset`.
5. Sur GitHub, ouvrir `src/config.js` (crayon), coller l'URL du projet et la clé **publique**,
   puis « Commit changes ». La compilation repart toute seule.

Ne jamais coller la clé secrète (`service_role` / `sb_secret_`).

## Mise à jour d'une base déjà créée
Exécutez UNE fois `supabase/mise-a-jour-4.sql` (« SQL Editor » > « Run »). Elle réunit les anciennes mises à jour
1 (profils privés), 2 (étiquettes, envies) et 3 (corbeille, brouillons, ordre du voyage) ; on peut la relancer sans risque.
Une base toute neuve n'a besoin que de `supabase/base.sql`.

## Widget et mode hors connexion
Le widget d'écran d'accueil existe sur Android uniquement (appui long sur l'écran d'accueil > Widgets > Findys).
Les tuiles de carte déjà vues restent visibles hors connexion sur Android ; sur iPhone seuls vos lieux et envies
sont conservés.

## Google et Twitch (facultatif)
Créer des identifiants chez Google Cloud ou dev.twitch.tv avec l'adresse de retour indiquée par
Supabase, puis activer le fournisseur dans Supabase. Le bouton apparaît alors dans l'application,
sans recompiler. Apple demande en plus un compte développeur Apple payant.

## Télécharger
GitHub > « Actions » > dernière exécution > « Artifacts » : `Repere-android` (APK) et `Repere-ios`
(IPA non signé, à signer avec Sideloadly ou AltStore).

## À savoir
- Un lieu est privé par défaut. « Public » : visible par toute personne utilisant l'application.
- Les profils (nom, pseudo, bio, photo) sont visibles par tous.
- Les signalements arrivent dans la table `reports`.
- APK de test : désinstaller l'ancienne version avant d'installer la nouvelle.
- Pas encore : blocage d'utilisateurs, conditions d'utilisation et politique de confidentialité
  (nécessaires avant une publication sur les boutiques).
