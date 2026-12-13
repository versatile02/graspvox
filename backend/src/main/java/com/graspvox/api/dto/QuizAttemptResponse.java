package com.graspvox.api.dto;

import java.time.Instant;
import java.util.UUID;

public record QuizAttemptResponse(
        UUID id,
        String skillSlug,
        int score,
        int totalQuestions,
        double accuracyPercent,
        Instant attemptedAt,
        int currentStreak
) {}
