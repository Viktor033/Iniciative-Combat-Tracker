package com.ttrpg.tracker.shared.exception;

import java.time.Instant;
import java.util.List;

public record ApiErrorResponse(
    Instant timestamp,
    int status,
    String code,
    String message,
    String path,
    List<String> details
) {
    public static ApiErrorResponse of(int status, String code, String message, String path, List<String> details) {
        return new ApiErrorResponse(Instant.now(), status, code, message, path, details != null ? details : List.of());
    }
}
