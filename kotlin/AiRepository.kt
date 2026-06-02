package com.example.translator.ui

interface AiRepository {
    suspend fun getAiResponse(prompt: String): String
}
