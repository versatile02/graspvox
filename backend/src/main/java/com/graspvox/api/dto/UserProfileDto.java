package com.graspvox.api.dto;

import java.time.LocalDate;
import java.util.UUID;

public record UserProfileDto(
        UUID id,
        String name,
        String email,
        String authProvider,
        String avatarUrl,
        String selectedPath,
        int currentStreak,
        LocalDate lastActiveDate,
        int aiRequestsToday,
        int aiDailyLimit
) {}
