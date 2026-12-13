package com.graspvox.api.dto;

import java.util.List;

public record CareerPathDto(
        String id,
        String name,
        String badge,
        String tagline,
        List<String> skillSlugs
) {}
