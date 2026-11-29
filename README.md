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

## Meals and offline storage

**Find** searches the bundled vegan recipes by dish or ingredient. Meal-type filters use the categories in `data/recipe_converter/recipes.json`. Open a dish for its ingredient quantities, cooking method, yield, and preparation and cooking times.

**Plan** assigns a recipe to breakfast, lunch, dinner, or snack on a local calendar date. Choose an empty slot to find a dish, or use **Plan this meal** from a recipe. An occupied slot names the dish that will be replaced. **Ingredients for this day** shows the quantities for each planned recipe as written.

**Saved** keeps a personal shortlist independently of the plan. Saving, unsaving, planning, and removing a meal work offline. The shared store in `store/services/mealLibrary.ts` persists confirmed edits in AsyncStorage under `recipe-bookmarks` and `meal-plan-v1`. Existing bookmarks from the earlier sample list appear under **Earlier bookmarks**. They retain their original dish names where known and can be removed.

**More** contains Exercises, Taste Match, the reading screens, appearance settings, and Photo history. Taking a photo asks for camera access. New photos are copied into app-owned storage and the latest 20 are listed on the device. Older captures can still be viewed while their original files are available. Photo history is a visual diary. To look up an ingredient, type it into Find.

## Architecture and verification

Expo Router starts at `app/index.tsx` and opens the Find tab. The main screens share light and dark palettes, Source Sans 3 type styles, and Ionicons. The system setting follows device appearance. Redux handles appearance, photo history, and the secondary Taste Match tool. The optional Home greeting reads a device profile from Realm. The catalog and meal plan use bundled data and on-device storage.

Run `node --test tests/mealLibrary.test.mjs` for the offline storage regression tests. They simulate the native storage boundary and cover old bookmarks, dated slots, concurrent changes, failures, and restart restoration.

For an Android smoke test, install a standalone preview APK, enable airplane mode, and cold-launch the app. Search for **basmati**, open **Soya Chunk Biryani**, save it, and add it to a future date and slot. Close and reopen the app, check both Saved and Plan, and expand that day's ingredients. Replace or remove the meal and verify that the saved recipe is still in Saved. In More, try each appearance setting and check that opening Photo history asks for camera permission only when you tap **Take photo**.

## Backend

Find, Plan, Saved, and the local profile work without an application server. The example item client in `store/services/itemService.ts` uses `GET /items` and `POST /items` with `EXPO_PUBLIC_API_URL` as its base. It defaults to `http://localhost:3000/api`. On Android, loopback points to the device or emulator. To develop a compatible service on the host, use `http://10.0.2.2:3000/api` from the standard Android emulator or a reachable host address from a physical device. To use those endpoints away from your development network, configure an API address reachable from that network.

This branch contains the client side of that example. No routed screen starts the item sync hook, and the active Realm provider does not register the example `Item` schema.
