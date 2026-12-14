package com.graspvox.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.graspvox.api.dto.*;
import com.graspvox.api.entity.QuizAttemptEntity;
import com.graspvox.api.entity.UserEntity;
import com.graspvox.api.entity.UserProgressEntity;
import com.graspvox.api.repository.QuizAttemptRepository;
import com.graspvox.api.repository.UserProgressRepository;
import com.graspvox.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ProgressService {

    private final UserRepository userRepository;
    private final UserProgressRepository progressRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final AuthService authService;
    private final SeedService seedService;
    private final SkillService skillService;

    @Transactional
    public TopicProgressResponse upsertTopicProgress(UUID userId, TopicProgressRequest req) {
        UserEntity user = authService.findById(userId);

        UserProgressEntity entry = progressRepository
                .findByUserIdAndSkillSlugAndTopicId(userId, req.skillSlug(), req.topicId())
                .orElseGet(() -> UserProgressEntity.builder()
                        .user(user)
                        .skillSlug(req.skillSlug())
                        .topicId(req.topicId())
                        .build());

        if (req.mastered() != null) {
            entry.setMastered(req.mastered());
        }
        if (req.practiceSolved() != null) {
            entry.setPracticeSolved(req.practiceSolved());
        }

        UserProgressEntity saved = progressRepository.save(entry);
        if (Boolean.TRUE.equals(req.mastered()) || Boolean.TRUE.equals(req.practiceSolved())) {
            touchStreak(user);
        }

        return new TopicProgressResponse(
                saved.getSkillSlug(),
                saved.getTopicId(),
                saved.isMastered(),
                saved.isPracticeSolved(),
                user.getCurrentStreak(),
                saved.getUpdatedAt()
        );
    }

    @Transactional
    public QuizAttemptResponse recordQuizAttempt(UUID userId, QuizAttemptRequest req) {
        UserEntity user = authService.findById(userId);
        int boundedScore = Math.min(req.score(), req.totalQuestions());
        double accuracy = Math.round((boundedScore * 1000.0 / req.totalQuestions())) / 10.0;

        QuizAttemptEntity attempt = quizAttemptRepository.save(QuizAttemptEntity.builder()
                .user(user)
                .skillSlug(req.skillSlug())
                .score(boundedScore)
                .totalQuestions(req.totalQuestions())
                .accuracyPercent(accuracy)
                .build());

        touchStreak(user);

        return new QuizAttemptResponse(
                attempt.getId(),
                attempt.getSkillSlug(),
                attempt.getScore(),
                attempt.getTotalQuestions(),
                attempt.getAccuracyPercent(),
                attempt.getAttemptedAt(),
                user.getCurrentStreak()
        );
    }

    @Transactional
    public List<String> updateHiddenCustomSkills(UUID userId, List<String> hiddenSkillSlugs) {
        UserEntity user = authService.findById(userId);
        List<String> clean = hiddenSkillSlugs == null
                ? List.of()
                : hiddenSkillSlugs.stream()
                        .filter(Objects::nonNull)
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .distinct()
                        .toList();
        user.setHiddenCustomSkills(String.join(",", clean));
        userRepository.save(user);
        return clean;
    }

    @Transactional(readOnly = true)
    public DashboardResponse buildDashboard(UUID userId) {
        UserEntity user = authService.findById(userId);
        List<SkillDto> allSkills = skillService.getCachedSkills();
        List<UserProgressEntity> progresses = progressRepository.findByUserId(userId);
        List<QuizAttemptEntity> attempts = quizAttemptRepository.findByUserIdOrderByAttemptedAtDesc(userId);

        Map<String, Boolean> masteredMap = new HashMap<>();
        Map<String, Boolean> practiceSolvedMap = new HashMap<>();

        for (UserProgressEntity p : progresses) {
            if (p.isMastered()) {
                masteredMap.put(p.getSkillSlug() + "::" + p.getTopicId(), true);
            }
            if (p.isPracticeSolved()) {
                practiceSolvedMap.put(p.getSkillSlug() + "::" + p.getTopicId(), true);
            }
        }

        Map<String, List<Double>> quizScoresBySkill = new HashMap<>();
        for (QuizAttemptEntity a : attempts) {
            quizScoresBySkill.computeIfAbsent(a.getSkillSlug(), k -> new ArrayList<>()).add(a.getAccuracyPercent());
        }

        CareerPathDto activePath = seedService.getCareerPaths().stream()
                .filter(p -> p.id().equals(user.getSelectedPath()))
                .findFirst()
                .orElse(null);

        Set<String> activePathSlugs = activePath != null
                ? new HashSet<>(activePath.skillSlugs())
                : Collections.emptySet();

        int overallMastered = 0;
        int overallTopics = 0;
        int overallPracticeSolved = 0;
        int overallPracticeTotal = 0;
        int pathMastered = 0;
        int pathTopics = 0;

        List<DashboardResponse.SkillBreakdownDto> breakdown = new ArrayList<>();
        List<DashboardResponse.WeakAreaDto> weakAreas = new ArrayList<>();

        for (SkillDto skill : allSkills) {
            JsonNode topics = skill.topics();
            JsonNode practice = skill.practice();
            int totalTopics = topics != null && topics.isArray() ? topics.size() : 0;
            int totalPractice = practice != null && practice.isArray() ? practice.size() : 0;

            int masteredCount = 0;
            if (topics != null && topics.isArray()) {
                for (JsonNode t : topics) {
                    String tid = t.path("id").asText("");
                    boolean isMastered = masteredMap.getOrDefault(skill.slug() + "::" + tid, false);
                    if (isMastered) {
                        masteredCount++;
                    } else if ("Must-Know".equalsIgnoreCase(t.path("priority").asText(t.path("tag").asText("")))
                            && (activePathSlugs.isEmpty() || activePathSlugs.contains(skill.slug()))
                            && weakAreas.size() < 8) {
                        weakAreas.add(new DashboardResponse.WeakAreaDto(
                                skill.slug(),
                                skill.name(),
                                "Unmastered Must-Know topic",
                                tid,
                                t.path("title").asText(tid)
                        ));
                    }
                }
            }

            int solvedCount = 0;
            if (practice != null && practice.isArray()) {
                for (JsonNode p : practice) {
                    String pid = p.path("id").asText("");
                    if (practiceSolvedMap.getOrDefault(skill.slug() + "::" + pid, false)) {
                        solvedCount++;
                    }
                }
            }

            List<Double> scores = quizScoresBySkill.getOrDefault(skill.slug(), List.of());
            Double avgAcc = scores.isEmpty()
                    ? null
                    : Math.round(scores.stream().mapToDouble(Double::doubleValue).average().orElse(0) * 10.0) / 10.0;

            if (avgAcc != null && avgAcc < 60.0) {
                weakAreas.add(0, new DashboardResponse.WeakAreaDto(
                        skill.slug(),
                        skill.name(),
                        "Quiz accuracy below 60% (" + avgAcc + "%)",
                        null,
                        null
                ));
            }

            overallMastered += masteredCount;
            overallTopics += totalTopics;
            overallPracticeSolved += solvedCount;
            overallPracticeTotal += totalPractice;
            if (activePathSlugs.contains(skill.slug())) {
                pathMastered += masteredCount;
                pathTopics += totalTopics;
            }

            int readiness = totalTopics == 0 ? 0 : (int) Math.round((masteredCount * 100.0) / totalTopics);
            breakdown.add(new DashboardResponse.SkillBreakdownDto(
                    skill.slug(),
                    skill.name(),
                    masteredCount,
                    totalTopics,
                    solvedCount,
                    totalPractice,
                    avgAcc,
                    readiness
            ));
        }

        int overallReadiness = overallTopics == 0 ? 0 : (int) Math.round((overallMastered * 100.0) / overallTopics);
        int pathCompletion = pathTopics == 0 ? overallReadiness : (int) Math.round((pathMastered * 100.0) / pathTopics);

        List<QuizAttemptResponse> recentAttempts = attempts.stream()
                .limit(10)
                .map(a -> new QuizAttemptResponse(
                        a.getId(),
                        a.getSkillSlug(),
                        a.getScore(),
                        a.getTotalQuestions(),
                        a.getAccuracyPercent(),
                        a.getAttemptedAt(),
                        user.getCurrentStreak()
                ))
                .toList();

        LocalDate todayUtc = LocalDate.now(ZoneOffset.UTC);
        Map<LocalDate, int[]> dailyCounts = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            dailyCounts.put(todayUtc.minusDays(i), new int[]{0, 0, 0});
        }

        for (UserProgressEntity p : progresses) {
            if (p.getUpdatedAt() == null) continue;
            LocalDate d = p.getUpdatedAt().atOffset(ZoneOffset.UTC).toLocalDate();
            int[] counts = dailyCounts.get(d);
            if (counts != null) {
                if (p.isMastered()) counts[0]++;
                if (p.isPracticeSolved()) counts[1]++;
            }
        }

        for (QuizAttemptEntity a : attempts) {
            if (a.getAttemptedAt() == null) continue;
            LocalDate d = a.getAttemptedAt().atOffset(ZoneOffset.UTC).toLocalDate();
            int[] counts = dailyCounts.get(d);
            if (counts != null) {
                counts[2]++;
            }
        }

        List<DashboardResponse.DailyActivityDto> last7DaysActivity = dailyCounts.entrySet().stream()
                .map(e -> new DashboardResponse.DailyActivityDto(
                        e.getKey().toString(),
                        e.getValue()[0],
                        e.getValue()[1],
                        e.getValue()[2]
                ))
                .toList();

        int[] todayCounts = dailyCounts.getOrDefault(todayUtc, new int[]{0, 0, 0});
        List<String> hiddenCustomSkills = parseHiddenSkills(user.getHiddenCustomSkills());

        return new DashboardResponse(
                user.getSelectedPath(),
                overallReadiness,
                pathCompletion,
                overallMastered,
                overallTopics,
                overallPracticeSolved,
                overallPracticeTotal,
                user.getCurrentStreak(),
                todayCounts[0],
                todayCounts[1],
                todayCounts[2],
                hiddenCustomSkills,
                last7DaysActivity,
                breakdown,
                weakAreas,
                masteredMap,
                practiceSolvedMap,
                recentAttempts
        );
    }

    private List<String> parseHiddenSkills(String raw) {
        if (raw == null || raw.isBlank()) {
            return List.of();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }

    private void touchStreak(UserEntity user) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate last = user.getLastActiveDate();
        if (today.equals(last)) {
            return;
        }
        if (last != null && last.plusDays(1).equals(today)) {
            user.setCurrentStreak(user.getCurrentStreak() + 1);
        } else {
            user.setCurrentStreak(1);
        }
        user.setLastActiveDate(today);
        userRepository.save(user);
    }
}
