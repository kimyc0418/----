package com.example.translator.ui

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.io.IOException

class AiRepositoryImpl(
    private val client: OkHttpClient = OkHttpClient(),
    private val baseUrl: String = "http://10.0.2.2:5000" // Points to localhost in Android Emulator
) : AiRepository {

    private val mediaType = "application/json; charset=utf-8".toMediaType()

    override suspend fun getAiResponse(prompt: String): String = withContext(Dispatchers.IO) {
        // Parse the topic title from the prompt pattern
        val titleLinePrefix = "주제 제목: "
        val titleLine = prompt.split("\n").find { it.startsWith(titleLinePrefix) }
        val title = titleLine?.substring(titleLinePrefix.length)?.trim() ?: prompt

        val json = JSONObject().apply {
            put("title", title)
            put("formality", "low") // default standard formality
        }

        val requestBody = json.toString().toRequestBody(mediaType)
        val request = Request.Builder()
            .url("$baseUrl/api/ai-generate-template")
            .post(requestBody)
            .build()

        client.newCall(request).execute().use { response ->
            if (!response.isSuccessful) throw IOException("Request failed: $response")
            val responseBody = response.body?.string() ?: ""
            val jsonResponse = JSONObject(responseBody)
            jsonResponse.optString("content", "")
        }
    }
}
