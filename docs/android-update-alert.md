# Optional Android update alert

On a release build, the app asks Google Play whether a newer compatible version
is available to the current user. After the launch screen and session restore,
it shows **Update available** with **Update** and **Later**. Update opens the
Google Play app listing, with the HTTPS listing as a fallback. Later, Android
Back and tapping outside the alert all leave the current app usable. The alert
appears at most once per cold launch; returning from Google Play does not repeat
it. The app never forces an update, downloads an APK, or signs the user out.

The availability check runs in the background, times out after eight seconds,
and silently skips errors, Expo Go, development builds, unsupported platforms
and older binaries that do not contain the native module. A result received
while the app is backgrounded waits until the app becomes active.

## Publishing and testing

This build introduces the feature. Older published versions without this code
cannot show the custom alert; use Play Console recovery prompts for those users.
The latest version does not show an update alert just because it was rebuilt.
Google Play must report a newer version that the user is eligible to install.
No backend version flag or manual version-name comparison is required.

1. Install a release containing this module through Google Play internal testing
   using a tester account. Sideloaded APKs and Expo Go cannot validate Play update
   eligibility.
2. Publish a second internal-testing release with a higher Android version code
   and wait until it is available to the same account and device.
3. Open the older installed release. Confirm the alert appears and **Later**,
   Android Back and outside dismissal all allow normal use, including Reels.
4. Relaunch the older release, choose **Update**, and confirm Google Play opens
   with an eligible update. Returning without updating must leave the app usable.
5. Install the update and confirm no update alert appears for that latest release.
6. Check offline launch: the app must remain usable without an update alert.

Run `npm run test:app-updates` for the automated controller and bridge tests.
