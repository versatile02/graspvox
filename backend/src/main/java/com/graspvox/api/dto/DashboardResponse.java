package com.graspvox.api.dto;

import java.util.List;
import java.util.Map;

public record DashboardResponse(
        String selectedPath,
        int overallReadinessPercent,
        int pathCompletionPercent,
        int masteredTopicsCount,
        int totalTopicsCount,
        int practiceSolvedCount,
        int totalPracticeCount,
        int currentStreak,
        List<SkillBreakdownDto> skillBreakdown,
        List<WeakAreaDto> weakAreas,
        Map<String, Boolean> masteredMap,
        Map<String, Boolean> practiceSolvedMap,
        List<QuizAttemptResponse> recentAttempts
) {
    public record SkillBreakdownDto(
            String skillSlug,
            String skillName,
            int masteredCount,
            int totalTopics,
            int practiceSolved,
            int totalPractice,
            Double averageQuizAccuracy,
            int readinessPercent
    ) {}

    public record WeakAreaDto(
            String skillSlug,
            String skillName,
            String reason,
            String topicId,
            String topicTitle
    ) {}
}
