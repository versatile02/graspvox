package com.graspvox.api.dto;

import java.time.Instant;

public record TopicProgressResponse(
        String skillSlug,
        String topicId,
        boolean mastered,
        boolean practiceSolved,
        int currentStreak,
        Instant updatedAt
) {}
