package com.graspvox.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GenerateSkillRequest(
        @NotBlank(message = "Skill name is required")
        @Size(min = 2, max = 80, message = "Skill name must be 2 to 80 characters")
        String skillName,

        String targetPath
) {}
