package com.graspvox.api.dto;

import com.fasterxml.jackson.databind.JsonNode;

import java.util.List;

public record SkillDto(
        String id,
        String slug,
        String name,
        List<String> paths,
        int orderIndex,
        String description,
        JsonNode topics,
        JsonNode practice,
        JsonNode quizzes,
        boolean custom,
        boolean cachedHit
) {}
