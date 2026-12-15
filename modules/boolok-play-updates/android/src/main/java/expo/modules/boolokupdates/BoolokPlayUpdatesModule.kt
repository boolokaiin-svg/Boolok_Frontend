package expo.modules.boolokupdates

import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.install.model.UpdateAvailability
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class BoolokPlayUpdatesModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("BoolokPlayUpdates")

    // Only query availability. Never start a forced or immediate update flow.
    AsyncFunction("checkForUpdate") { promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.resolve(null)
      } else {
        try {
          AppUpdateManagerFactory.create(context).appUpdateInfo
            .addOnSuccessListener { info ->
              promise.resolve(mapOf(
                "updateAvailable" to (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE),
                "availableVersionCode" to info.availableVersionCode(),
                "packageName" to context.packageName
              ))
            }
            // Offline, sideloaded installs and unavailable Play services must
            // never prevent opening or continuing to use the app.
            .addOnFailureListener { promise.resolve(null) }
        } catch (_: Exception) {
          promise.resolve(null)
        }
      }
    }
  }
}
