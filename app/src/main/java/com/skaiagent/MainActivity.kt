package com.skaiagent

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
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
        setContent { AgentScreen(
            onSpeak = { tts?.speak(it, TextToSpeech.QUEUE_FLUSH, null, "sk-reply") },
            onVoice = { launchVoiceInput() }
        ) }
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
        if (requestCode == 42 && resultCode == RESULT_OK) {
            val spoken = data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
            if (!spoken.isNullOrBlank()) {
                // Voice transcript is placed into the chat by the next UI iteration.
            }
        }
    }
    override fun onDestroy() { tts?.shutdown(); super.onDestroy() }
}

@Composable
private fun AgentScreen(onSpeak: (String) -> Unit, onVoice: () -> Unit) {
    var input by remember { mutableStateOf("") }
    var lines by remember { mutableStateOf(listOf(ChatLine("SK", "Hello! I am SK AI Agent. Your assistant interface is ready. Connect an AI backend to enable intelligent answers."))) }
    val context = androidx.compose.ui.platform.LocalContext.current
    val notificationAccess = remember {
        android.provider.Settings.Secure.getString(context.contentResolver, "enabled_notification_listeners")
            ?.contains(context.packageName) == true
    }
    MaterialTheme(colorScheme = lightColorScheme(primary = Blue, background = Color(0xFFF5F8FF))) {
        Column(Modifier.fillMaxSize().background(Color(0xFFF5F8FF)).padding(16.dp)) {
            Text("SK AI Agent", style = MaterialTheme.typography.headlineMedium, color = Blue)
            Text("Your personal assistant", color = Color.Gray)
            Spacer(Modifier.height(12.dp))
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(18.dp)) {
                Column(Modifier.padding(14.dp)) {
                    Text("Assistant status", style = MaterialTheme.typography.titleMedium)
                    Text("App ready • Android 14 compatible", color = Blue)
                    Text(if (notificationAccess) "Notification access: enabled" else "Notification access: not enabled")
                    TextButton(onClick = { context.startActivity(Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")) }) {
                        Text("Configure notification access")
                    }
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
                OutlinedTextField(value = input, onValueChange = { input = it }, modifier = Modifier.weight(1f), placeholder = { Text("Message SK AI...") }, shape = RoundedCornerShape(16.dp))
                IconButton(onClick = onVoice) { Icon(Icons.Default.Mic, contentDescription = "Voice input", tint = Blue) }
                IconButton(onClick = {
                    if (input.isNotBlank()) {
                        val question = input.trim()
                        val reply = "AI backend is not connected yet. Your message was received: $question"
                        lines = lines + ChatLine("You", question) + ChatLine("SK", reply)
                        onSpeak(reply)
                        input = ""
                    }
                }) { Icon(Icons.Default.Send, contentDescription = "Send", tint = Blue) }
            }
        }
    }
}
