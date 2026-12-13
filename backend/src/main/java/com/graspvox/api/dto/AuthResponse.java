package com.graspvox.api.dto;

public record AuthResponse(
        String token,
        UserProfileDto user
) {}
