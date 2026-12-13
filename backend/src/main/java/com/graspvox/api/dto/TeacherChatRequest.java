package com.graspvox.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record TeacherChatRequest(
        @NotBlank(message = "skillName is required")
        String skillName,

        @NotBlank(message = "topicTitle is required")
        String topicTitle,

        String concept,
        String spokenScript,

        @NotBlank(message = "userMessage is required")
        @Size(max = 1500, message = "Message too long")
        String userMessage,

        String languageMode,
        List<ChatTurn> history
) {
    public record ChatTurn(String role, String text) {}
}
