package com.graspvox.api.dto;

import java.util.List;

public record HiddenCustomSkillsRequest(
        List<String> hiddenSkillSlugs
) {}
