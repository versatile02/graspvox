package com.graspvox.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record QuizAttemptRequest(
        @NotBlank(message = "skillSlug is required")
        String skillSlug,

        @Min(value = 0, message = "score must be >= 0")
        int score,

        @Min(value = 1, message = "totalQuestions must be >= 1")
        int totalQuestions
) {}
