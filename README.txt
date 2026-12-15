Arkaroo MC - Android app (source project)

A McHost-style app made for your Minecraft server: Servers, Map, Console,
Plugins and Profile tabs, plus Settings and File Explorer screens.
The app is one page in app/src/main/assets/www/index.html inside a small
Android WebView app. It builds your settings, files and Termux commands,
copies them, and opens Termux for you. The server itself runs in Termux.

BUILD THE APK

A) On your phone with GitHub (no computer):
   1. Unzip this file on your phone.
   2. Create a free GitHub account and a new repository.
   3. Upload everything inside the ArkarooMC folder (keep the folders,
      including the hidden .github folder).
   4. Open the Actions tab and run "Build APK" (it also runs by itself
      when you upload).
   5. When it is green, open the run and download the artifact
      arkaroo-mc-apk. Unzip it and install the .apk
      (allow "install unknown apps" for your browser or Files app).

B) On a computer with Android Studio:
   1. Open the ArkarooMC folder in Android Studio.
   2. Build > Build Bundle(s) / APK(s) > Build APK(s).

The APK is a debug build signed with a debug key. It installs fine for your own use.
Needs Android 8.0 or newer. Install Termux from F-Droid or GitHub.
