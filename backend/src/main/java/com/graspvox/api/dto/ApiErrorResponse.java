package com.graspvox.api.dto;

public record ApiErrorResponse(
        String timestamp,
        int status,
        String error,
        String message
) {}
