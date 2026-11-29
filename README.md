# Vegan Diet

Vegan Diet (named **Vegan India** in the app configuration) is an Expo SDK 54 / React Native 0.81 app. The `dev` branch contains the app at the repository root. Run the commands below in the directory containing `package.json`.

## Run on Android

Use Node.js 20.19.4 or newer, npm, JDK 17, and Android SDK Platform 36, Build Tools 36.0.0, and Android SDK Platform-Tools. The native build uses NDK 27.1.12297006. Set `JAVA_HOME` and `ANDROID_HOME` to your local installations and put the SDK's `platform-tools` directory on your `PATH`. Start an Android Studio emulator or connect a USB-debugging device and confirm it appears as `device` in `adb devices`.

```sh
npm ci
npm run android
```

The Android script runs `expo run:android`. On the first run it generates the ignored `android/` project, builds and installs a debug app, and starts Metro. Use this development build because Realm needs native code beyond the modules bundled in Expo Go. For later JavaScript or TypeScript edits, restart Metro with `npx expo start --dev-client` and open the installed app. Rebuild with `npm run android` after changing native dependencies or config plugins.

For a standalone Android build, the `preview` profile in `eas.json` specifies an internally distributed APK. Its JavaScript and static assets ship with the app, so it can start without Metro. The `development` profile builds a development client. The EAS project ID in `app.json` identifies a project. Ownership and build access are managed separately in Expo.

Run `npm run lint` for the Expo lint checks and `npx tsc --noEmit` for the TypeScript check.

To check offline use on a standalone build, enable airplane mode before launching. Open **Home → Quick Actions → Exercises**, then open a story and a recipe card list. Toggle a recipe bookmark in **Saved**, close the app, and reopen it with airplane mode still on. The instructions, illustrations, and saved selection should all be available.

## Architecture and data

Expo Router starts at `app/index.tsx`, which redirects to the Home tab in `app/(tabs)/index.tsx`. The root layout in `app/_layout.tsx` wraps routes with Redux and a local Realm. Screens use TypeScript, React Native styles, and the project's NativeWind configuration. The active Realm schemas are registered in `db/RealmProvider.tsx`.

| Screen or feature | Where the data comes from |
| --- | --- |
| Home greeting | `hooks/useUserProfile.ts` observes the local Realm profile. Home shows the saved name when present and **Hello 🌱** for a missing profile or blank name. No current screen saves a name. |
| Home cards and Profile | The impact figures, streak, featured recipes, and Profile tab identity and statistics are sample values in the screens. Recipe and story cards use local illustrations. |
| Plan and Favorites | Plan starts with sample nutrition totals and updates them in component state. Its profile form logs the submission. Saved starts with sample recipes and stores bookmark changes in on-device AsyncStorage. |
| Taste Match | Redux filters bundled recipes from `data/recipe_converter/recipes.json`. Realm recipe and meal-log schemas and hooks also exist for future screen integrations. |
| Exercises | Home → Quick Actions → Exercises opens six bundled movements across mobility, cardio, and strength. All instructions are available offline. |
| Camera and history | Home opens the camera with `expo-image-picker`. Redux saves the mode, image URI, and timestamp in AsyncStorage and the screen shows a bundled story. The capture flow performs no barcode lookup, ingredient recognition, or nutrition analysis. |

## Backend

Home and the local profile work without an application server. The example item client in `store/services/itemService.ts` uses `GET /items` and `POST /items` with `EXPO_PUBLIC_API_URL` as its base. It defaults to `http://localhost:3000/api`. On Android, loopback points to the device or emulator. To develop a compatible service on the host, use `http://10.0.2.2:3000/api` from the standard Android emulator or a reachable host address from a physical device. To use those endpoints away from your development network, configure an API address reachable from that network.

This branch contains the client side of that example. No routed screen starts the item sync hook, and the active Realm provider does not register the example `Item` schema.
