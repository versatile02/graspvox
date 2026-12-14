package com.graspvox.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.graspvox.api.dto.*;
import com.graspvox.api.entity.SkillEntity;
import com.graspvox.api.exception.ApiException;
import com.graspvox.api.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AiFeatureService {

    private final SkillRepository skillRepository;
    private final SkillService skillService;
    private final GeminiService geminiService;
    private final AiRateLimitService rateLimitService;
    private final ObjectMapper objectMapper;

    @Transactional
    public SkillDto generateExtraQuizzes(UUID userId, GenerateQuizRequest req) {
        SkillEntity skill = skillService.findEntityBySlug(req.skillSlug());
        rateLimitService.consumeQuotaOrThrow(userId);

        String difficulty = (req.difficulty() == null || req.difficulty().isBlank())
                ? "Interview-Level"
                : req.difficulty().trim();

        String prompt = """
                Generate 5 fresh %s multiple-choice interview questions for the skill "%s".
                Return STRICT JSON matching:
                {
                  "quizzes": [
                    {
                      "id": "%s-ai-%d-1",
                      "question": "Crisp interview question",
                      "options": ["Option A", "Option B", "Option C", "Option D"],
                      "correctAnswer": "Exact matching text of one option",
                      "explanation": "Brief explanation of why it is correct",
                      "explanationHinglish": "Brief Hinglish explanation"
                    }
                  ]
                }
                Each question must have 4 options and correctAnswer must equal one option verbatim.
                """.formatted(difficulty, skill.getName(), skill.getSlug(), System.currentTimeMillis());

        JsonNode generated = geminiService.generateJsonPrompt(prompt, 0.45);
        JsonNode newQuizzes = generated.path("quizzes");
        if (!newQuizzes.isArray() || newQuizzes.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "AI did not return valid quiz questions.");
        }

        try {
            ObjectNode content = (ObjectNode) objectMapper.readTree(skill.getContentJson());
            ArrayNode existing = content.path("quizzes").isArray()
                    ? (ArrayNode) content.path("quizzes")
                    : content.putArray("quizzes");

            int idx = 1;
            long stamp = System.currentTimeMillis();
            for (JsonNode q : newQuizzes) {
                if (q instanceof ObjectNode qObj) {
                    qObj.put("id", skill.getSlug() + "-ai-" + stamp + "-" + (idx++));
                    existing.add(qObj);
                }
            }
            content.set("quizzes", existing);
            skill.setContentJson(objectMapper.writeValueAsString(content));
            SkillEntity saved = skillRepository.save(skill);
            skillService.evictCatalogCache();
            return skillService.toDto(saved, false);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not save AI quizzes: " + ex.getMessage());
        }
    }

    @Transactional
    public SkillDto translateTopicToHinglish(UUID userId, TranslateHinglishRequest req) {
        SkillEntity skill = skillService.findEntityBySlug(req.skillSlug());
        try {
            ObjectNode content = (ObjectNode) objectMapper.readTree(skill.getContentJson());
            ArrayNode topics = (ArrayNode) content.path("topics");

            ObjectNode targetTopic = null;
            for (JsonNode node : topics) {
                if (node instanceof ObjectNode t && req.topicId().equals(t.path("id").asText())) {
                    targetTopic = t;
                    break;
                }
            }
            if (targetTopic == null) {
                throw new ApiException(HttpStatus.NOT_FOUND, "Topic not found: " + req.topicId());
            }

            // Serve cached Hinglish from PostgreSQL at $0 cost if already stored
            if (!targetTopic.path("conceptHinglish").asText("").isBlank()
                    && !targetTopic.path("spokenScriptHinglish").asText("").isBlank()) {
                return skillService.toDto(skill, true);
            }

            rateLimitService.consumeQuotaOrThrow(userId);

            String prompt = """
                    Translate the following interview topic into natural, friendly Romanized Hinglish (Hindi in English alphabet) while keeping technical terms in English.
                    Return STRICT JSON only:
                    {
                      "conceptHinglish": "...",
                      "spokenScriptHinglish": "...",
                      "crossAnswersHinglish": ["..."]
                    }
                    Topic Data:
                    %s
                    """.formatted(objectMapper.writeValueAsString(targetTopic));

            JsonNode translated = geminiService.generateJsonPrompt(prompt, 0.25);
            if (!translated.path("conceptHinglish").asText("").isBlank()) {
                targetTopic.put("conceptHinglish", translated.path("conceptHinglish").asText());
            }
            if (!translated.path("spokenScriptHinglish").asText("").isBlank()) {
                targetTopic.put("spokenScriptHinglish", translated.path("spokenScriptHinglish").asText());
            }

            JsonNode cqs = targetTopic.path("crossQuestions");
            JsonNode cqHinglish = translated.path("crossAnswersHinglish");
            if (cqs.isArray() && cqHinglish.isArray()) {
                for (int i = 0; i < Math.min(cqs.size(), cqHinglish.size()); i++) {
                    if (cqs.get(i) instanceof ObjectNode cqObj) {
                        cqObj.put("aHinglish", cqHinglish.get(i).asText(""));
                    }
                }
            }

            skill.setContentJson(objectMapper.writeValueAsString(content));
            SkillEntity saved = skillRepository.save(skill);
            skillService.evictCatalogCache();
            return skillService.toDto(saved, false);
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed caching Hinglish translation.");
        }
    }

    public TeacherChatResponse askTeacher(UUID userId, TeacherChatRequest req) {
        rateLimitService.consumeQuotaOrThrow(userId);
        String reply = geminiService.generateTeacherReply(req);
        return new TeacherChatResponse(reply);
    }
}
