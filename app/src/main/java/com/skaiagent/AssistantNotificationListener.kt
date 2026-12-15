package com.skaiagent

import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Receives notifications only after the device owner explicitly enables notification access.
 * This starter intentionally does not read OTPs, upload notification content, or auto-send replies.
 */
class AssistantNotificationListener : NotificationListenerService() {
    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        // Future iteration: show an on-device suggested-reply card with explicit user approval.
        // Do not transmit notification contents without clear consent.
    }
}
