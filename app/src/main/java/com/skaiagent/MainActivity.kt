package com.skaiagent

import android.content.Intent
import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale

private val Blue = Color(0xFF1769E0)
private data class ChatLine(val from: String, val message: String)

class MainActivity : ComponentActivity() {
    private var tts: TextToSpeech? = null
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        tts = TextToSpeech(this) { status ->
            if (status == TextToSpeech.SUCCESS) tts?.language = Locale.getDefault()
        }
        setContent {
            AgentScreen(
                onSpeak = { tts?.speak(it, TextToSpeech.QUEUE_FLUSH, null, "sk-reply") },
                onVoice = { launchVoiceInput() }
            )
        }
    }
    private fun launchVoiceInput() {
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault())
        }
        runCatching { startActivityForResult(intent, 42) }
    }
    @Deprecated("Deprecated by Android; retained for broad device compatibility")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
    }
    override fun onDestroy() { tts?.shutdown(); super.onDestroy() }
}

@Composable
private fun AgentScreen(onSpeak: (String) -> Unit, onVoice: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var input by remember { mutableStateOf("") }
    var lines by remember { mutableStateOf(listOf(ChatLine("SK", "Assalam-o-alaikum! Main SK AI Agent hoon. Gemini connect karne ke liye Settings mein apni API key save karein."))) }
    var showSettings by remember { mutableStateOf(false) }
    var apiKey by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    var status by remember { mutableStateOf(if (GeminiClient.hasApiKey(context)) "Gemini key saved" else "Gemini not connected") }
    var inbox by remember { mutableStateOf("Tap refresh to view locally captured notifications.") }
    val notificationAccess = remember {
        android.provider.Settings.Secure.getString(context.contentResolver, "enabled_notification_listeners")
            ?.contains(context.packageName) == true
    }
    MaterialTheme(colorScheme = lightColorScheme(primary = Blue, background = Color(0xFFF5F8FF))) {
        Column(Modifier.fillMaxSize().background(Color(0xFFF5F8FF)).padding(16.dp)) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text("SK AI Agent", style = MaterialTheme.typography.headlineMedium, color = Blue)
                    Text("Your personal assistant • $status", color = Color(0xFF43805D))
                }
                IconButton(onClick = { showSettings = true }) {
                    Icon(Icons.Default.Settings, contentDescription = "Gemini settings", tint = Blue)
                }
            }
            Spacer(Modifier.height(8.dp))
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(18.dp)) {
                Column(Modifier.padding(12.dp)) {
                    Text("Android assistant", style = MaterialTheme.typography.titleMedium)
                    Text(if (notificationAccess) "Notification access: enabled" else "Notification access: not enabled")
                    TextButton(onClick = { context.startActivity(Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")) }) {
                        Text("Configure notification access")
                    }
                    TextButton(onClick = { inbox = NotificationStore.recent(context) }) {
                        Text("Refresh notification inbox")
                    }
                    Text(inbox, style = MaterialTheme.typography.bodySmall, maxLines = 5)
                }
            }
            Spacer(Modifier.height(12.dp))
            LazyColumn(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(lines) { line ->
                    Card(colors = CardDefaults.cardColors(containerColor = if (line.from == "You") Color(0xFFE2EEFF) else Color.White)) {
                        Column(Modifier.padding(12.dp)) {
                            Text(line.from, color = Blue, style = MaterialTheme.typography.labelMedium)
                            Text(line.message)
                        }
                    }
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(
                    value = input, onValueChange = { input = it }, modifier = Modifier.weight(1f),
                    placeholder = { Text("Message SK AI...") }, shape = RoundedCornerShape(16.dp),
                    enabled = !sending
                )
                IconButton(onClick = onVoice, enabled = !sending) { Icon(Icons.Default.Mic, contentDescription = "Voice input", tint = Blue) }
                IconButton(onClick = {
                    val question = input.trim()
                    if (question.isNotBlank() && !sending) {
                        lines = lines + ChatLine("You", question)
                        input = ""
                        sending = true
                        scope.launch {
                            val reply = withContext(Dispatchers.IO) {
                                runCatching { GeminiClient.ask(context, question) }
                                    .getOrElse { "Gemini error: ${it.message ?: "Please check your connection and API key."}" }
                            }
                            lines = lines + ChatLine("SK", reply)
                            sending = false
                            onSpeak(reply)
                        }
                    }
                }, enabled = !sending) { Icon(Icons.Default.Send, contentDescription = "Send", tint = Blue) }
            }
            if (sending) { Text("Gemini is thinking…", color = Blue, modifier = Modifier.padding(top = 6.dp)) }
        }
        if (showSettings) {
            AlertDialog(
                onDismissRequest = { showSettings = false },
                title = { Text("Connect Google Gemini") },
                text = {
                    Column {
                        Text("Create an API key in Google AI Studio, then paste it here. The key is encrypted on this phone.")
                        Spacer(Modifier.height(10.dp))
                        OutlinedTextField(
                            value = apiKey, onValueChange = { apiKey = it },
                            label = { Text("Gemini API key") },
                            visualTransformation = PasswordVisualTransformation(),
                            singleLine = true
                        )
                        Spacer(Modifier.height(6.dp))
                        Text("Get a key: aistudio.google.com/app/apikey", style = MaterialTheme.typography.bodySmall)
                    }
                },
                confirmButton = {
                    TextButton(onClick = {
                        if (apiKey.isNotBlank()) {
                            runCatching { GeminiClient.saveApiKey(context, apiKey) }
                                .onSuccess { status = "Gemini key saved"; apiKey = ""; showSettings = false }
                                .onFailure { status = "Could not save key: ${it.message}" }
                        }
                    }) { Text("Save key") }
                },
                dismissButton = { TextButton(onClick = { showSettings = false }) { Text("Cancel") } }
            )
        }
    }
}
