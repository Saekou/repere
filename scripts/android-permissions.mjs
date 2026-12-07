// Autorisations de position et lien de retour après connexion Google / Twitch.
import { cpSync, readFileSync, writeFileSync } from 'node:fs';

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
if (!xml.includes('FindysWidget')) {
  xml = xml.replace('</application>',
    '    <receiver android:name=".FindysWidget" android:label="Findys" android:exported="false">\n' +
    '            <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter>\n' +
    '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/findys_widget_info" />\n' +
    '        </receiver>\n    </application>');
}
// Widget : fichiers Java et ressources copiés dans le projet Android généré.
cpSync('android-extra/java', 'android/app/src/main/java/fr/repere/app', { recursive: true });
cpSync('android-extra/res', 'android/app/src/main/res', { recursive: true });
writeFileSync(file, xml);
