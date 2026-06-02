package com.example.myapp.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@Composable
fun TemplateGeneratorScreen(
    state: TemplateUiState,
    onAction: (TemplateAction) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. 주제 입력창
        OutlinedTextField(
            value = state.subject,
            onValueChange = { onAction(TemplateAction.OnSubjectChange(it)) },
            label = { Text("주제 제목 (예: 교수님 성적 정정 문의)") },
            modifier = Modifier.fillMaxWidth()
        )

        // 2. AI 템플릿 생성 버튼
        Button(
            onClick = { onAction(TemplateAction.OnGenerateTemplateClick) },
            modifier = Modifier.fillMaxWidth(),
            enabled = state.subject.isNotBlank() && !state.isLoading
        ) {
            if (state.isLoading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(20.dp),
                    color = Color.White,
                    strokeWidth = 2.dp
                )
            } else {
                Text("주제 맞춤 템플릿 생성하기 ✨")
            }
        }

        // 3. 템플릿 본문 입력/결과창
        OutlinedTextField(
            value = state.content,
            onValueChange = { onAction(TemplateAction.OnContentChange(it)) },
            label = { Text("템플릿 본문") },
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
        )
    }
}
