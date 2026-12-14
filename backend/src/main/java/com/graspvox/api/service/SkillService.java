package com.graspvox.api.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.graspvox.api.dto.GenerateSkillRequest;
import com.graspvox.api.dto.SkillDto;
import com.graspvox.api.dto.SkillsCatalogResponse;
import com.graspvox.api.entity.SkillEntity;
import com.graspvox.api.exception.ApiException;
import com.graspvox.api.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class SkillService {

    private final SkillRepository skillRepository;
    private final SeedService seedService;
    private final GeminiService geminiService;
    private final AiRateLimitService rateLimitService;
    private final ObjectMapper objectMapper;

    private volatile List<SkillDto> cachedSkills;
    private volatile Map<String, SkillDto> cachedBySlug;

    public void evictCatalogCache() {
        cachedSkills = null;
        cachedBySlug = null;
    }

    @Transactional(readOnly = true)
    public List<SkillDto> getCachedSkills() {
        List<SkillDto> snapshot = cachedSkills;
        if (snapshot != null) {
            return snapshot;
        }
        synchronized (this) {
            if (cachedSkills != null) {
                return cachedSkills;
            }
            List<SkillDto> loaded = skillRepository.findAllByOrderByOrderIndexAscCreatedAtAsc()
                    .stream()
                    .map(s -> toDto(s, false))
                    .toList();
            Map<String, SkillDto> bySlug = new HashMap<>(loaded.size() * 2);
            for (SkillDto dto : loaded) {
                bySlug.put(dto.slug(), dto);
            }
            cachedBySlug = Collections.unmodifiableMap(bySlug);
            cachedSkills = loaded;
            return loaded;
        }
    }

    @Transactional(readOnly = true)
    public SkillsCatalogResponse getCatalog() {
        return new SkillsCatalogResponse(seedService.getCareerPaths(), getCachedSkills());
    }

    @Transactional(readOnly = true)
    public SkillDto getSkillBySlug(String slug) {
        Map<String, SkillDto> map = cachedBySlug;
        if (map != null && map.containsKey(slug)) {
            return map.get(slug);
        }
        SkillEntity entity = findEntityBySlug(slug);
        return toDto(entity, false);
    }

    @Transactional
    public SkillDto generateOrGetCachedCustomSkill(UUID userId, GenerateSkillRequest req) {
        String cleanName = req.skillName().trim();
        String slug = normalizeSlug(cleanName);
        if (slug.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a valid skill name.");
        }

        // Smart Global Cache: Serve from PostgreSQL at $0 AI cost if ANY user already generated it!
        Optional<SkillEntity> cached = skillRepository.findBySlug(slug);
        if (cached.isPresent()) {
            return toDto(cached.get(), true);
        }

        // Only consume AI quota when cache misses
        rateLimitService.consumeQuotaOrThrow(userId);

        String prompt = """
                You are a Senior Technical Interview Coach building an interview-ready learning module for "%s" targeted at complete beginners through fresher interviews.
                Return STRICT valid JSON only matching this exact structure:
                {
                  "name": "%s",
                  "description": "Concise 1-sentence summary of what interviewers test in %s.",
                  "topics": [
                    {
                      "id": "%s-topic-1",
                      "orderIndex": 1,
                      "title": "Foundational topic title",
                      "priority": "Must-Know",
                      "difficulty": "Beginner",
                      "roundType": "Theory",
                      "concept": "Clear 2-3 sentence beginner mental model + real-world analogy.",
                      "conceptHinglish": "Natural Romanized Hinglish translation keeping English technical terms.",
                      "codeSnippet": "Short, clean idiomatic code/architecture snippet (4-8 lines max)",
                      "spokenScript": "Crisp 45-second spoken interview answer in confident conversational English.",
                      "spokenScriptHinglish": "1-sentence Hinglish summary of the spoken answer.",
                      "crossQuestions": [
                        { "q": "Likely follow-up question 1", "a": "Crisp 1-2 sentence answer", "aHinglish": "Short Hinglish answer" }
                      ]
                    }
                  ],
                  "practice": [
                    {
                      "id": "%s-p1",
                      "title": "Practical coding/scenario challenge",
                      "difficulty": "Easy",
                      "prompt": "Clear concise problem prompt",
                      "hint": "Helpful step-by-step hint",
                      "hintHinglish": "Hint in Hinglish",
                      "solution": "Clean solution code or architecture"
                    }
                  ],
                  "quizzes": [
                    {
                      "id": "%s-q1",
                      "question": "Realistic MCQ testing conceptual depth",
                      "options": ["Option A", "Option B", "Option C", "Option D"],
                      "correctAnswer": "Exact matching text of one of the 4 options",
                      "explanation": "Concise explanation why this option is correct",
                      "explanationHinglish": "Concise Hinglish explanation"
                    }
                  ]
                }
                Provide 4 chronological topics (Beginner -> Intermediate -> Advanced, mixing Theory/Coding/System Design and Must-Know/High-Frequency/Tricky / Deep-Dive), 2 practice problems, and 4 quiz MCQs. Keep string values single-line or properly JSON-escaped (use \\n inside codeSnippet). Ensure every correctAnswer matches one option string verbatim.
                """.formatted(cleanName, cleanName, cleanName, slug, slug, slug);

        JsonNode generated = geminiService.generateJsonPrompt(prompt, 0.35);
        ObjectNode normalizedContent = normalizeGeneratedContent(generated, slug);

        List<String> paths = (req.targetPath() != null && !req.targetPath().isBlank())
                ? List.of(req.targetPath().trim())
                : List.of("custom");

        try {
            SkillEntity entity = SkillEntity.builder()
                    .slug(slug)
                    .name(generated.path("name").asText(cleanName))
                    .paths(objectMapper.writeValueAsString(paths))
                    .orderIndex(100)
                    .contentJson(objectMapper.writeValueAsString(normalizedContent))
                    .custom(true)
                    .build();

            SkillEntity saved = skillRepository.save(entity);
            evictCatalogCache();
            return toDto(saved, false);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed saving generated skill: " + ex.getMessage());
        }
    }

    public SkillEntity findEntityBySlug(String slug) {
        return skillRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Skill not found: " + slug));
    }

    public SkillDto toDto(SkillEntity entity, boolean cachedHit) {
        try {
            List<String> paths = objectMapper.readValue(entity.getPaths(), new TypeReference<>() {});
            JsonNode content = objectMapper.readTree(entity.getContentJson());
            return new SkillDto(
                    entity.getSlug(),
                    entity.getSlug(),
                    entity.getName(),
                    paths,
                    entity.getOrderIndex(),
                    content.path("description").asText(""),
                    content.path("topics"),
                    content.path("practice"),
                    content.path("quizzes"),
                    entity.isCustom(),
                    cachedHit
            );
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Corrupt skill JSON for " + entity.getSlug());
        }
    }

    private ObjectNode normalizeGeneratedContent(JsonNode raw, String slug) {
        ObjectNode content = objectMapper.createObjectNode();
        content.put("description", raw.path("description").asText("Interview prep module for " + slug));

        ArrayNode topics = objectMapper.createArrayNode();
        JsonNode rawTopics = raw.path("topics");
        if (rawTopics.isArray()) {
            int i = 1;
            for (JsonNode t : rawTopics) {
                ObjectNode topic = (t instanceof ObjectNode obj) ? obj.deepCopy() : objectMapper.createObjectNode();
                if (topic.path("id").asText("").isBlank()) {
                    topic.put("id", slug + "-t-" + i);
                }
                topic.put("orderIndex", topic.path("orderIndex").asInt(i));
                String priority = topic.path("priority").asText(topic.path("tag").asText("Must-Know"));
                topic.put("priority", priority);
                topic.put("tag", priority);
                topic.put("difficulty", topic.path("difficulty").asText(i <= 2 ? "Beginner" : "Intermediate"));
                topic.put("roundType", topic.path("roundType").asText("Theory"));
                topics.add(topic);
                i++;
            }
        }
        content.set("topics", topics);
        content.set("practice", raw.path("practice").isArray() ? raw.path("practice") : objectMapper.createArrayNode());
        content.set("quizzes", raw.path("quizzes").isArray() ? raw.path("quizzes") : objectMapper.createArrayNode());
        return content;
    }

    public static String normalizeSlug(String raw) {
        if (raw == null) return "";
        return raw.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
    }
}
