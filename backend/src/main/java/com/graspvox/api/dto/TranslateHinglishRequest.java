package com.graspvox.api.dto;

import jakarta.validation.constraints.NotBlank;

public record TranslateHinglishRequest(
        @NotBlank(message = "skillSlug is required")
        String skillSlug,

        @NotBlank(message = "topicId is required")
        String topicId
) {}
