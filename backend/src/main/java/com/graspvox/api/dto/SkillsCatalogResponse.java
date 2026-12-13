package com.graspvox.api.dto;

import java.util.List;

public record SkillsCatalogResponse(
        List<CareerPathDto> paths,
        List<SkillDto> skills
) {}
