package com.graspvox.api.dto;

import jakarta.validation.constraints.NotBlank;

public record TopicProgressRequest(
        @NotBlank(message = "skillSlug is required")
        String skillSlug,

        @NotBlank(message = "topicId is required")
        String topicId,

        Boolean mastered,
        Boolean practiceSolved
) {}
