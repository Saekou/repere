# Repère : obtenir l'APK (Android) et l'IPA (iPhone)

Un seul code (`src/index.html`) pour les deux, empaqueté avec Capacitor. GitHub compile pour vous.

## 1. Compiler
1. Créer un compte gratuit sur github.com, puis un nouveau dépôt.
2. Y envoyer **le contenu** de ce dossier, y compris `.github/workflows/build.yml`.
   Ce dossier commence par un point et peut être masqué : si besoin, sur GitHub,
   « Add file » > « Create new file », nommer `.github/workflows/build.yml` et coller son contenu.
3. Onglet « Actions » > « Construire Android et iOS » > « Run workflow ».
4. À la fin, ouvrir l'exécution et télécharger en bas : `Repere-android` (APK) et `Repere-ios` (IPA),
   puis décompresser.

## 2. Installer
- Android : ouvrir `Repere.apk` sur le téléphone et autoriser l'installation depuis cette source.
- iPhone : l'IPA n'est pas signé. Il faut le signer avec un outil comme Sideloadly ou AltStore
  et votre identifiant Apple. Avec un compte gratuit, l'application expire après 7 jours
  (à réinstaller).

## Ce que contient cette version
- Réel : carte et globe (OpenStreetMap), commerces proches, recherche de lieux, position,
  lieux enregistrés sur le téléphone, thème, langues.
- Simulé : connexion Apple / Google / Twitch / e-mail, profils des autres.

## Bon à savoir
- Internet est nécessaire pour la carte.
- Chaque compilation de l'APK de test utilise une nouvelle clé : désinstaller l'ancienne version
  avant la nouvelle (les lieux enregistrés sont alors perdus).
