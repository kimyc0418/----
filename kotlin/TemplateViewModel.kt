package com.example.translator.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.launch

class TemplateViewModel(
    private val aiRepository: AiRepository
) : ViewModel() {

    // Antigravity style state management using Compose state delegates
    var state by mutableStateOf(TemplateUiState())
        private set

    fun handleAction(action: TemplateAction) {
        when (action) {
            is TemplateAction.OnSubjectChange -> {
                state = state.copy(subject = action.newSubject)
            }
            is TemplateAction.OnContentChange -> {
                state = state.copy(content = action.newContent)
            }
            TemplateAction.OnGenerateTemplateClick -> {
                generateAiTemplate()
            }
        }
    }

    private fun generateAiTemplate() {
        viewModelScope.launch {
            state = state.copy(isLoading = true)
            
            // Assemble prompt for LLM API
            val prompt = """
                당신은 말투 변환기 앱의 템플릿 생성기입니다. 사용자가 제공한 '주제 제목'을 바탕으로, 나중에 세부 사항만 입력해서 완성할 수 있는 범용적인 템플릿 본문을 작성해 주세요. 
                
                [조건]
                1. 가변적인 정보는 반드시 '[ ]' 대괄호 안에 넣어 표현하세요. (예: [이름], [날짜], [이유])
                2. 말투 변환 전의 '기본형(평어 또는 표준 표준어)'으로 작성하세요.
                3. 너무 길지 않고 핵심만 담은 3~4줄 내외로 작성하세요.
                
                주제 제목: ${state.subject}
                템플릿 본문:
            """.trimIndent()

            runCatching {
                aiRepository.getAiResponse(prompt)
            }.onSuccess { aiGeneratedTemplate ->
                // Overwrite content state with AI generated template body
                state = state.copy(
                    content = aiGeneratedTemplate,
                    isLoading = false
                )
            }.onFailure {
                // Error handling
                state = state.copy(
                    content = "템플릿 생성에 실패하였습니다. 백엔드 또는 네트워크 연결 상태를 확인하세요.",
                    isLoading = false
                )
            }
        }
    }
}
