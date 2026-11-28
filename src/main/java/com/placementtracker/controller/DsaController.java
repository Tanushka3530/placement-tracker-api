
package com.placementtracker.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.placementtracker.entity.DsaProblem;
import com.placementtracker.service.DsaService;

@RestController
@RequestMapping("/api/dsa")
public class DsaController {

    private final DsaService dsaService;

    public DsaController(DsaService dsaService) {
        this.dsaService = dsaService;
    }

    // Add a new DSA problem
    @PostMapping
    public DsaProblem addProblem(@Valid @RequestBody DsaProblem problem) {
        return dsaService.addProblem(problem);
    }

    // Get all DSA problems
    @GetMapping
    public List<DsaProblem> getAllProblems() {
        return dsaService.getAllProblems();
    }

    // Get DSA problem by ID
    @GetMapping("/{id}")
    public DsaProblem getProblemById(@PathVariable Long id) {
        return dsaService.getProblemById(id);
    }

    // Update DSA problem
    @PutMapping("/{id}")
    public DsaProblem updateProblem(
            @PathVariable Long id,
            @Valid @RequestBody DsaProblem problem) {

        return dsaService.updateProblem(id, problem);
    }

    // Delete DSA problem
    @DeleteMapping("/{id}")
    public String deleteProblem(@PathVariable Long id) {
        dsaService.deleteProblem(id);
        return "DSA problem deleted successfully!";
    }
}
