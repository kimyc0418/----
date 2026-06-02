package com.example.myapp.data

import com.example.myapp.data.AiApiService

class AiRepositoryImpl(
    private val aiApiService: AiApiService
) : AiRepository {

    private val templateList = mutableListOf("성적관련문의하기", "과제관련문의하기")

    override fun getTemplates(): List<String> = templateList

    override fun addTemplate(template: String) {
        if (!templateList.contains(template)) templateList.add(template)
    }

    override fun updateTemplate(oldTemplate: String, newTemplate: String) {
        val index = templateList.indexOf(oldTemplate)
        if (index != -1) {
            templateList[index] = newTemplate
        }
    }

    override fun deleteTemplate(template: String) {
        templateList.remove(template)
    }

    override suspend fun correctText(inputText: String): Result<String> {
        val systemPrompt = """
            너는 입력된 문장의 맞춤법과 띄어쓰기 오류만 정밀하게 수정하는 한국어 텍스트 교정 전문가야.
            
            [교정 원칙 - 절대 준수]
            1. 정상적인 표현을 오판하여 강제로 변형하지 마십시오.
               - 예: '~하지 않도록', '~생기지 않도록' 같은 올바른 부정 표현은 절대 건드리지 마세요.
            2. 한국어에 없는 괴상한 어미 변형을 절대 금지합니다.
               - '좋집니다', '생기집니다' 같은 잘못된 혼종 어미는 절대로 출력해서는 안 됩니다.
            3. 원문의 어조와 단어 선택을 최대한 보존하세요.
               - 과도한 문어체나 격식체(금일, 누를 끼치게 되어, 철저히 등)로 문장을 화려하게 바꾸지 마십시오.
               - 20대 대학생이 쓰는 자연스럽고 담백한 말투(~합니다, ~해요 체)를 유지하십시오.
            4. 오직 명백한 맞춤법 오류, 띄어쓰기, 비문(문장 성분 불일치)만 정확하게 고치십시오. 문장 구조를 완전히 새로 쓰지 마세요.
            
            오직 교정된 결과 문장만 출력해줘. 다른 설명은 제외해.
        """.trimIndent()

        val userPrompt = "다음 문장을 자연스럽게 교정해줘: \"$inputText\""

        return try {
            val response = aiApiService.generateContent(
                systemInstruction = systemPrompt,
                prompt = userPrompt,
                temperature = 0.1f // 최소한의 변형만 허용하도록 온도를 더 낮춤
            )
            Result.success(response.text.trim())
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
