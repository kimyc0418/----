package com.example.translator.ui

sealed class TemplateAction {
    data class OnSubjectChange(val newSubject: String) : TemplateAction()
    data class OnContentChange(val newContent: String) : TemplateAction()
    object OnGenerateTemplateClick : TemplateAction()
}
