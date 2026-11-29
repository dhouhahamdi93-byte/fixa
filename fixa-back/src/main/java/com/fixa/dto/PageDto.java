package com.fixa.dto;

import java.util.List;

public record PageDto<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <T> PageDto<T> of(List<T> content, int page, int size) {
        int safeSize = size <= 0 ? 12 : size;
        long total = content.size();
        return new PageDto<>(content, page, safeSize, total, (int) Math.ceil((double) total / safeSize));
    }
}
