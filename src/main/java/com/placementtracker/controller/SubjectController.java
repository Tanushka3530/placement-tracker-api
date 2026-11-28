
package com.placementtracker.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.placementtracker.entity.Subject;
import com.placementtracker.service.SubjectService;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    // Add a new subject
    @PostMapping
    public Subject addSubject(@Valid @RequestBody Subject subject) {
        return subjectService.addSubject(subject);
    }

    // Get all subjects
    @GetMapping
    public List<Subject> getAllSubjects() {
        return subjectService.getAllSubjects();
    }

    // Get subject by ID
    @GetMapping("/{id}")
    public Subject getSubjectById(@PathVariable Long id) {
        return subjectService.getSubjectById(id);
    }

    // Update subject
    @PutMapping("/{id}")
    public Subject updateSubject(
            @PathVariable Long id,
            @Valid @RequestBody Subject subject) {

        return subjectService.updateSubject(id, subject);
    }

    // Delete subject
    @DeleteMapping("/{id}")
    public String deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        return "Subject deleted successfully!";
    }
}
