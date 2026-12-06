# Evergreen Gallery

Single-file gallery app (`www/index.html`) wrapped with Capacitor for Android. Nothing loads from the internet.

## Build

First time: `npm install`, then `npm run android:add`.
Every time after: `npm run android:sync`, then `npm run android:open` and build the APK in Android Studio.

`android:sync` compiles Tailwind to `www/css/app.css`, checks nothing loads online, runs `cap sync`, and patches the Android project (permissions, gallery intent filters, GalleryTools plugin). It is safe to re-run.

Put your own `icon.png` and `small-icon.png` (and `manifest.json`) in `www/`.

Edit `www/index.html` directly. Android patches live in `scripts/patch-android.mjs`; native Java in `native/android/`.

## Editor

Open a photo, tap Edit. Tabs: Crop (drag edges and corners, aspect presets, 90° turns, flip, rotate by degree with the slider), Adjust (filters, brightness, contrast, saturation), Draw (pen, marker, arrow, line, box, oval, mosaic, move/delete), Text (tap to add, tap to edit, drag to move; colour, size, bold, box). Undo/redo cover every step. Saving re-encodes the photo, which also removes its metadata.

## Show hidden files

Settings > Show hidden files (asks for your PIN, same as the vault). Hidden = dot-named files/folders and folders containing `.nomedia`; `.thumbnails` is always skipped. It turns off when you leave the app.

## Other notes

- Needs "All files access" on Android to move, rename and delete; the app has a banner with an Allow button.
- Default gallery: after installing, Settings > Apps > Default apps > Gallery.
- Vault: tap the logo 3 times, enter your PIN (gear on that screen changes it). Photos and videos are AES-encrypted.
