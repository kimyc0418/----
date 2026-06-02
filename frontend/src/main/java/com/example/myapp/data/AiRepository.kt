package com.example.myapp.data

interface AiRepository {
    suspend fun correctText(inputText: String): Result<String>
    fun getTemplates(): List<String>
    fun addTemplate(template: String)
    fun updateTemplate(oldTemplate: String, newTemplate: String)
    fun deleteTemplate(template: String)
}
