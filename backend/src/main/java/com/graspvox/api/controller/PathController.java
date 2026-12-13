package com.graspvox.api.controller;

import com.graspvox.api.dto.CareerPathDto;
import com.graspvox.api.service.SeedService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/paths")
@RequiredArgsConstructor
public class PathController {

    private final SeedService seedService;

    @GetMapping
    public List<CareerPathDto> listPaths() {
        return seedService.getCareerPaths();
    }
}
