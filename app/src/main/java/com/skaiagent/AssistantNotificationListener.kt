package com.skaiagent

import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Captures notification previews locally only after the device owner explicitly
 * enables notification access. No network calls and no automatic replies.
 */
class AssistantNotificationListener : NotificationListenerService() {
    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        val notification = sbn?.notification ?: return
        val extras = notification.extras ?: return
        val title = extras.getCharSequence("android.title")?.toString().orEmpty()
        val message = extras.getCharSequence("android.text")?.toString().orEmpty()
        if (title.isBlank() && message.isBlank()) return

        // Avoid storing this app's own notifications.
        if (sbn.packageName == packageName) return

        NotificationStore.add(
            applicationContext,
            sbn.packageName,
            title,
            message,
            sbn.postTime
        )
    }
}
