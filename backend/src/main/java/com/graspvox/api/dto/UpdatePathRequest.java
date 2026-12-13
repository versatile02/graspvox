package com.graspvox.api.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdatePathRequest(
        @NotBlank(message = "Path ID is required")
        String selectedPath
) {}
