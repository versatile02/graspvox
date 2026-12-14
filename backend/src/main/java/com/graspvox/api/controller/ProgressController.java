package com.graspvox.api.controller;

import com.graspvox.api.dto.*;
import com.graspvox.api.security.UserPrincipal;
import com.graspvox.api.service.ProgressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
@RequiredArgsConstructor
public class ProgressController {

    private final ProgressService progressService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> dashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(progressService.buildDashboard(principal.getUserId()));
    }

    @PostMapping("/topic")
    public ResponseEntity<TopicProgressResponse> toggleTopic(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody TopicProgressRequest req
    ) {
        return ResponseEntity.ok(progressService.upsertTopicProgress(principal.getUserId(), req));
    }

    @PostMapping("/quiz-attempt")
    public ResponseEntity<QuizAttemptResponse> saveQuizAttempt(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody QuizAttemptRequest req
    ) {
        return ResponseEntity.ok(progressService.recordQuizAttempt(principal.getUserId(), req));
    }

    @PutMapping("/hidden-custom-skills")
    public ResponseEntity<List<String>> updateHiddenCustomSkills(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody HiddenCustomSkillsRequest req
    ) {
        return ResponseEntity.ok(
                progressService.updateHiddenCustomSkills(principal.getUserId(), req.hiddenSkillSlugs())
        );
    }
}
