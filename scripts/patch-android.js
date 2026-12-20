// Adds the camera/microphone permissions to the generated Android project.
const fs = require('fs');
const file = require('path').join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
let xml = fs.readFileSync(file, 'utf8');
const add = [
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
  '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />',
  '<uses-feature android:name="android.hardware.camera" android:required="false" />',
  '<uses-feature android:name="android.hardware.camera.front" android:required="false" />',
  '<uses-feature android:name="android.hardware.microphone" android:required="false" />',
].filter((l) => !xml.includes(l.match(/android:name="([^"]+)"/)[1]));
if (add.length) xml = xml.replace('</manifest>', `    ${add.join('\n    ')}\n</manifest>`);
fs.writeFileSync(file, xml);
console.log('AndroidManifest patched.');
