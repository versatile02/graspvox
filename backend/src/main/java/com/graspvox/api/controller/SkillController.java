package com.graspvox.api.controller;

import com.graspvox.api.dto.GenerateSkillRequest;
import com.graspvox.api.dto.SkillDto;
import com.graspvox.api.dto.SkillsCatalogResponse;
import com.graspvox.api.security.UserPrincipal;
import com.graspvox.api.service.SkillService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillService skillService;

    @GetMapping
    public ResponseEntity<SkillsCatalogResponse> getCatalog() {
        return ResponseEntity.ok(skillService.getCatalog());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<SkillDto> getSkill(@PathVariable String slug) {
        return ResponseEntity.ok(skillService.getSkillBySlug(slug));
    }

    @PostMapping("/generate")
    public ResponseEntity<SkillDto> generateSkill(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateSkillRequest req
    ) {
        return ResponseEntity.ok(skillService.generateOrGetCachedCustomSkill(principal.getUserId(), req));
    }
}
