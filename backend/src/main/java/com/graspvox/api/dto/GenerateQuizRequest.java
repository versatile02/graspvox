package com.graspvox.api.dto;

import jakarta.validation.constraints.NotBlank;

public record GenerateQuizRequest(
        @NotBlank(message = "skillSlug is required")
        String skillSlug,

        String difficulty
) {}
