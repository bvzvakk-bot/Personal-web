package com.skaiagent

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * Stores the user's Gemini API key encrypted with an Android Keystore AES key.
 * For production distribution, route requests through a private backend.
 */
object GeminiClient {
    private const val PREFS = "sk_ai_secure"
    private const val KEY_ALIAS = "sk_ai_gemini_key_v1"
    private const val PRIMARY_MODEL = "gemini-3.8-flash"
    private const val FALLBACK_MODEL = "gemini-3.5-flash-lite"

    fun saveApiKey(context: Context, apiKey: String) {
        val key = getOrCreateSecretKey()
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, key)
        val encrypted = cipher.doFinal(apiKey.trim().toByteArray(Charsets.UTF_8))
        val packed = cipher.iv + encrypted
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().putString("gemini_key", Base64.encodeToString(packed, Base64.NO_WRAP)).apply()
    }

    fun hasApiKey(context: Context): Boolean =
        !context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("gemini_key", null).isNullOrBlank()

    private fun readApiKey(context: Context): String {
        val packedText = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString("gemini_key", null) ?: throw IllegalStateException("Gemini API key not set. Tap Settings to add it.")
        val packed = Base64.decode(packedText, Base64.NO_WRAP)
        require(packed.size > 12) { "Saved API key is invalid. Please save it again." }
        val iv = packed.copyOfRange(0, 12)
        val encrypted = packed.copyOfRange(12, packed.size)
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, getOrCreateSecretKey(), GCMParameterSpec(128, iv))
        return String(cipher.doFinal(encrypted), Charsets.UTF_8)
    }

    private fun getOrCreateSecretKey(): SecretKey {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (store.getKey(KEY_ALIAS, null) as? SecretKey)?.let { return it }
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        generator.init(
            KeyGenParameterSpec.Builder(KEY_ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setRandomizedEncryptionRequired(true)
                .build()
        )
        return generator.generateKey()
    }

    fun ask(context: Context, prompt: String): String {
        val apiKey = readApiKey(context)
        val primary = requestModel(apiKey, prompt, PRIMARY_MODEL)
        if (primary.status == 429 || primary.status == 503 || primary.status == 500) {
            val fallback = requestModel(apiKey, prompt, FALLBACK_MODEL)
            if (fallback.status in 200..299) return fallback.answer
            throw IllegalStateException(fallback.error ?: primary.error ?: "Gemini is temporarily busy. Please try again.")
        }
        if (primary.status !in 200..299) {
            throw IllegalStateException(primary.error ?: "Gemini request failed (HTTP ${primary.status}). Check your API key and quota.")
        }
        return primary.answer
    }

    private data class ModelResult(val status: Int, val answer: String = "", val error: String? = null)

    private fun requestModel(apiKey: String, prompt: String, model: String): ModelResult {
        val endpoint = URL("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent")
        val connection = (endpoint.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 20000
            readTimeout = 60000
            doOutput = true
            setRequestProperty("Content-Type", "application/json; charset=utf-8")
            setRequestProperty("x-goog-api-key", apiKey)
        }
        try {
            val body = JSONObject()
                .put("contents", org.json.JSONArray().put(
                    JSONObject().put("role", "user").put(
                        "parts", org.json.JSONArray().put(JSONObject().put("text", prompt))
                    )
                ))
                .put("generationConfig", JSONObject().put("maxOutputTokens", 1024))
            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val response = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (status !in 200..299) {
                val message = runCatching { JSONObject(response).getJSONObject("error").getString("message") }.getOrNull()
                return ModelResult(status, error = message ?: "Gemini request failed (HTTP $status).")
            }
            val json = JSONObject(response)
            val candidates = json.optJSONArray("candidates")
            val parts = candidates?.optJSONObject(0)?.optJSONObject("content")?.optJSONArray("parts")
            val answer = parts?.let { array ->
                (0 until array.length()).mapNotNull { array.optJSONObject(it)?.optString("text") }.joinToString("\n").trim()
            }.orEmpty()
            return ModelResult(status, answer = if (answer.isBlank()) "Gemini returned no text. Try asking again." else answer)
        } finally {
            connection.disconnect()
        }
    }
}
