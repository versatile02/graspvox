package com.graspvox.api.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.graspvox.api.dto.CareerPathDto;
import com.graspvox.api.entity.SkillEntity;
import com.graspvox.api.repository.SkillRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SeedService {

    private static final String SKILL_SEED_PATTERN = "classpath*:seed/skills/*.json";

    private final SkillRepository skillRepository;
    private final ObjectMapper objectMapper;

    private List<CareerPathDto> cachedPaths = List.of();

    @PostConstruct
    @Transactional
    public void seedOnStartup() {
        loadPaths();
        int inserted = 0;
        int synced = 0;

        try {
            PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
            Resource[] resources = resolver.getResources(SKILL_SEED_PATTERN);
            Arrays.sort(resources, Comparator.comparing(r -> r.getFilename() == null ? "" : r.getFilename()));

            for (Resource res : resources) {
                try (InputStream is = res.getInputStream()) {
                    JsonNode root = objectMapper.readTree(is);
                    List<JsonNode> nodes = new ArrayList<>();
                    if (root.isArray()) {
                        root.forEach(nodes::add);
                    } else if (root.isObject()) {
                        nodes.add(root);
                    }

                    for (JsonNode skillNode : nodes) {
                        String slug = skillNode.path("slug").asText("").trim();
                        if (slug.isBlank()) continue;

                        String name = skillNode.path("name").asText(slug);
                        int orderIndex = skillNode.path("orderIndex").asInt(99);
                        String pathsJson = objectMapper.writeValueAsString(skillNode.path("paths"));

                        ObjectNode content = objectMapper.createObjectNode();
                        content.put("description", skillNode.path("description").asText(""));
                        content.set("topics", skillNode.path("topics"));
                        content.set("practice", skillNode.path("practice"));
                        content.set("quizzes", skillNode.path("quizzes"));

                        Optional<SkillEntity> existingOpt = skillRepository.findBySlug(slug);
                        if (existingOpt.isEmpty()) {
                            skillRepository.save(SkillEntity.builder()
                                    .slug(slug)
                                    .name(name)
                                    .paths(pathsJson)
                                    .orderIndex(orderIndex)
                                    .contentJson(objectMapper.writeValueAsString(content))
                                    .custom(false)
                                    .build());
                            inserted++;
                        } else {
                            SkillEntity existing = existingOpt.get();
                            if (!existing.isCustom()) {
                                // Upsert pre-seeded modules cleanly while preserving DB-cached Hinglish & extra AI quizzes
                                String merged = mergeCachedAiFields(content, existing.getContentJson());
                                existing.setName(name);
                                existing.setPaths(pathsJson);
                                existing.setOrderIndex(orderIndex);
                                existing.setContentJson(merged);
                                skillRepository.save(existing);
                                synced++;
                            }
                        }
                    }
                } catch (IOException ex) {
                    log.error("Failed loading skill seed {}: {}", res.getFilename(), ex.getMessage(), ex);
                }
            }
        } catch (IOException ex) {
            log.error("Failed scanning skill seed pattern {}: {}", SKILL_SEED_PATTERN, ex.getMessage(), ex);
        }

        log.info("Graspvox seed sync complete: {} inserted, {} synced, {} career paths loaded.",
                inserted, synced, cachedPaths.size());
    }

    private void loadPaths() {
        ClassPathResource res = new ClassPathResource("seed/paths.json");
        if (!res.exists()) {
            cachedPaths = List.of();
            return;
        }
        try (InputStream is = res.getInputStream()) {
            cachedPaths = objectMapper.readValue(is, new TypeReference<>() {});
        } catch (IOException ex) {
            log.error("Failed to load seed/paths.json: {}", ex.getMessage(), ex);
            cachedPaths = List.of();
        }
    }

    public List<CareerPathDto> getCareerPaths() {
        return cachedPaths;
    }

    private String mergeCachedAiFields(ObjectNode seedContent, String existingJson) {
        try {
            JsonNode oldNode = objectMapper.readTree(existingJson);
            JsonNode oldTopics = oldNode.path("topics");
            JsonNode newTopics = seedContent.path("topics");

            if (oldTopics.isArray() && newTopics.isArray()) {
                for (JsonNode nt : newTopics) {
                    if (!(nt instanceof ObjectNode newTopic)) continue;
                    String id = newTopic.path("id").asText("");
                    for (JsonNode ot : oldTopics) {
                        if (!id.equals(ot.path("id").asText(""))) continue;
                        if (newTopic.path("conceptHinglish").asText("").isBlank()
                                && !ot.path("conceptHinglish").asText("").isBlank()) {
                            newTopic.put("conceptHinglish", ot.path("conceptHinglish").asText());
                        }
                        if (newTopic.path("spokenScriptHinglish").asText("").isBlank()
                                && !ot.path("spokenScriptHinglish").asText("").isBlank()) {
                            newTopic.put("spokenScriptHinglish", ot.path("spokenScriptHinglish").asText());
                        }
                    }
                }
            }

            JsonNode oldQuizzes = oldNode.path("quizzes");
            JsonNode newQuizzes = seedContent.path("quizzes");
            if (oldQuizzes.isArray() && newQuizzes.isArray()) {
                List<String> seedIds = new ArrayList<>();
                newQuizzes.forEach(q -> seedIds.add(q.path("id").asText("")));
                var combined = objectMapper.createArrayNode();
                newQuizzes.forEach(combined::add);
                for (JsonNode oq : oldQuizzes) {
                    String qid = oq.path("id").asText("");
                    if (!qid.isBlank() && !seedIds.contains(qid)) {
                        combined.add(oq);
                    }
                }
                seedContent.set("quizzes", combined);
            }

            return objectMapper.writeValueAsString(seedContent);
        } catch (Exception ex) {
            return seedContent.toString();
        }
    }
}
