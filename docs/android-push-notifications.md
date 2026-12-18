Android chat push notifications
===============================

The app now uses Expo Push Service and Firebase Cloud Messaging (FCM v1).
This feature covers new direct messages, including text, image and shared-post
messages sent through either the socket or REST path. It does not send SMS or
implement broadcast marketing notifications.

Existing application configuration
----------------------------------

- Android package: `com.boolokgpt`.
- Firebase project in `google-services.json`: `boolokone`.
- EAS project: `b5d5944c-0044-44a2-9c0f-1a4d2d395287`, owner `boolok`.
- SDK 54 compatible `expo-notifications` and `expo-device` are installed.
- `app.json` includes the notification plugin, `messages` channel and Firebase file.

Enable Android delivery
-----------------------

1. Open the Firebase Console and select `boolokone`. Ensure Firebase Cloud
   Messaging API (V1) is enabled in project settings > Cloud Messaging.
2. Open project settings > Service accounts. Generate a private service-account
   JSON key if you do not already have one suitable for sending FCM notifications.
   Keep the private key outside this repository.
3. In the Expo dashboard, open the existing `boolok` / `boolokai` project.
   Under Credentials > Android > `com.boolokgpt`, add the FCM V1 service-account
   key under Service credentials, or confirm that the existing key belongs to
   Firebase project `boolokone`.
   The CLI alternative is `npx eas-cli credentials --platform android`, then
   Google Service Account > Manage key for Push Notifications (FCM V1).
4. Deploy the backend changes to the existing Render Node backend service.
   Add `PUSH_NOTIFICATIONS_ENABLED=true` under Environment and deploy.
   If Enhanced Push Security is enabled for this Expo project, also set the
   server-only `EXPO_ACCESS_TOKEN` to an authorized Expo access token.
5. From this frontend directory, build a NEW installable APK:

   ```sh
   npx eas-cli build --platform android --profile preview
   ```

6. Install the new APK on a physical Android device, sign in, and allow the
   notification permission. Replacing JavaScript alone cannot add this native
   feature to an APK built before the notification libraries were included.

The Firebase `google-services.json` is client configuration and already exists
in this project. It is different from the PRIVATE service-account JSON uploaded
to EAS. The private file must never go in `app.json`, Expo public environment
variables, Git or the APK. No Firebase private key is needed in Render when Expo
is the delivery gateway.

Test delivery
-------------

- Install and log in on phone A as recipient A. Allow notifications.
- Sign in as B on another phone or the website and start a chat with A.
- Background A's app, then send a message from B. A should receive a generic
  "You have a new message" notification. Tapping opens the chat with B.
- Repeat after closing A's app normally. Android force-stop, disabled app/channel
  permissions, battery restrictions or missing Play services can prevent delivery.
- While A is viewing that same conversation, foreground banners are suppressed.
- Sign out A and send another message. The installation is unregistered on logout.
- Test account switching, denial of permissions, blocking, and a network outage.
- An old APK and Expo Go on Android cannot test this remote notification setup.

Backend behavior
----------------

The authenticated `PUT /api/push/device` registers one random app installation
and its Expo token to the signed-in account and session expiry. `DELETE` removes
only that account's installation. The app re-registers on launch, foregrounding
and token changes. Registration failures are retried when the app next foregrounds.

Messages stay in MongoDB as before. A separate MongoDB outbox queues push delivery
per message and installation. Workers claim jobs across backend processes, retry
temporary failures up to five times, and inspect Expo receipts after fifteen
minutes. Invalid device tokens are removed. Expired sessions, revoked sessions,
blocked/deleted/suspended accounts, and already-read/deleted messages are skipped
before sending. Outbox records expire after 24 hours; token records expire with
the login session. Account deletion removes both kinds of records.

Notifications contain no chat text or sender names on the lock screen. The
backend rechecks recipient ownership before sending, and taps only navigate when
the recipient matches the signed-in account. Background notifications already
accepted by FCM cannot be recalled. If logout happens offline and device removal
fails, a generic notification may still arrive until the registration expires or
is replaced. Expo acceptance/receipts are not proof that the user read a message.
Ambiguous network failures may produce duplicate notifications on retry.

Verification commands
---------------------

Frontend:

```sh
node scripts/test-push-notifications.cjs
npx tsc --noEmit
```

Backend:

```sh
node scripts/test-push-notifications.js
node scripts/test-message-deletion.js
node scripts/test-account-deletion.js
```

Tests mock external delivery. Actual FCM delivery requires configured EAS
credentials, a deployed backend and the rebuilt APK; it has not been verified by
these tests.

Official setup reference: https://docs.expo.dev/push-notifications/fcm-credentials/
