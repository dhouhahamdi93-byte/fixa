package com.fixa.dto;

import java.util.List;

public record FournisseurPublicDto(Long id, String nom, String domaine, String zone,
                                   Double noteMoyenne, long nombreAvis, List<ServiceDto> services) {
}
