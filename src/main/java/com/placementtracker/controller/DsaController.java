package com.placementtracker.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.placementtracker.entity.DsaProblem;
import com.placementtracker.service.DsaService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/dsa")
public class DsaController {

    private final DsaService dsaService;

    public DsaController(DsaService dsaService) {
        this.dsaService = dsaService;
    }

    // Add a new DSA problem
    @PostMapping
    public DsaProblem addProblem(
            @Valid @RequestBody DsaProblem problem,
            Authentication authentication) {

        return dsaService.addProblem(problem, authentication.getName());
    }

    // Get all DSA problems
    @GetMapping
    public List<DsaProblem> getAllProblems(Authentication authentication) {

        return dsaService.getAllProblems(authentication.getName());
    }

    // Get DSA problem by ID
    @GetMapping("/{id}")
    public DsaProblem getProblemById(
            @PathVariable Long id,
            Authentication authentication) {

        return dsaService.getProblemById(id, authentication.getName());
    }

    // Update DSA problem
    @PutMapping("/{id}")
    public DsaProblem updateProblem(
            @PathVariable Long id,
            @Valid @RequestBody DsaProblem problem,
            Authentication authentication) {

        return dsaService.updateProblem(
                id, problem, authentication.getName());
    }

    // Delete DSA problem
    @DeleteMapping("/{id}")
    public String deleteProblem(
            @PathVariable Long id,
            Authentication authentication) {

        dsaService.deleteProblem(id, authentication.getName());

        return "DSA problem deleted successfully!";
    }
}