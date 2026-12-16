package com.skaiagent

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/** Stores a small, on-device notification history. Nothing is uploaded. */
object NotificationStore {
    private const val PREFS = "sk_notification_inbox"
    private const val KEY_ITEMS = "items"
    private const val MAX_ITEMS = 50

    @Synchronized
    fun add(context: Context, app: String, title: String, message: String, time: Long) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val old = runCatching { JSONArray(prefs.getString(KEY_ITEMS, "[]")) }.getOrDefault(JSONArray())
        val next = JSONArray()
        next.put(JSONObject().apply {
            put("app", app.take(100))
            put("title", title.take(300))
            put("message", message.take(1000))
            put("time", time)
        })
        for (i in 0 until minOf(old.length(), MAX_ITEMS - 1)) {
            old.optJSONObject(i)?.let(next::put)
        }
        prefs.edit().putString(KEY_ITEMS, next.toString()).apply()
    }

    fun recent(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val items = runCatching { JSONArray(prefs.getString(KEY_ITEMS, "[]")) }.getOrDefault(JSONArray())
        if (items.length() == 0) return "No notifications captured yet."
        return buildString {
            for (i in 0 until items.length()) {
                val item = items.optJSONObject(i) ?: continue
                append(item.optString("app")).append(": ")
                append(item.optString("title"))
                val message = item.optString("message")
                if (message.isNotBlank()) append(" — ").append(message)
                append('\n')
            }
        }.trim()
    }
}
