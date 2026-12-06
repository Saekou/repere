// Autorisations de position et lien de retour après connexion Google / Twitch.
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'android/app/src/main/AndroidManifest.xml';
let xml = readFileSync(file, 'utf8');
if (!xml.includes('ACCESS_FINE_LOCATION')) {
  xml = xml.replace('</manifest>',
    '    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />\n' +
    '    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />\n</manifest>');
}
if (!xml.includes('android:scheme="fr.repere.app"')) {
  if (!xml.includes('</activity>')) throw new Error('Activité introuvable dans le manifeste');
  xml = xml.replace('</activity>',
    '    <intent-filter>\n' +
    '                <action android:name="android.intent.action.VIEW" />\n' +
    '                <category android:name="android.intent.category.DEFAULT" />\n' +
    '                <category android:name="android.intent.category.BROWSABLE" />\n' +
    '                <data android:scheme="fr.repere.app" />\n' +
    '            </intent-filter>\n        </activity>');
}
writeFileSync(file, xml);
