package com.graspvox.api.controller;

import com.graspvox.api.dto.*;
import com.graspvox.api.security.UserPrincipal;
import com.graspvox.api.service.AiFeatureService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiFeatureService aiFeatureService;

    @PostMapping("/quiz")
    public ResponseEntity<SkillDto> generateQuiz(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateQuizRequest req
    ) {
        return ResponseEntity.ok(aiFeatureService.generateExtraQuizzes(principal.getUserId(), req));
    }

    @PostMapping("/translate-hinglish")
    public ResponseEntity<SkillDto> translateHinglish(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody TranslateHinglishRequest req
    ) {
        return ResponseEntity.ok(aiFeatureService.translateTopicToHinglish(principal.getUserId(), req));
    }

    @PostMapping("/teacher")
    public ResponseEntity<TeacherChatResponse> teacherChat(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody TeacherChatRequest req
    ) {
        return ResponseEntity.ok(aiFeatureService.askTeacher(principal.getUserId(), req));
    }
}
