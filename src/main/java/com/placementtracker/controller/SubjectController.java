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

import com.placementtracker.entity.Subject;
import com.placementtracker.service.SubjectService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @PostMapping
    public Subject addSubject(
            @Valid @RequestBody Subject subject,
            Authentication authentication) {

        return subjectService.addSubject(subject, authentication.getName());
    }

    @GetMapping
    public List<Subject> getAllSubjects(Authentication authentication) {

        return subjectService.getAllSubjects(authentication.getName());
    }

    @GetMapping("/{id}")
    public Subject getSubjectById(
            @PathVariable Long id,
            Authentication authentication) {

        return subjectService.getSubjectById(id, authentication.getName());
    }

    @PutMapping("/{id}")
    public Subject updateSubject(
            @PathVariable Long id,
            @Valid @RequestBody Subject subject,
            Authentication authentication) {

        return subjectService.updateSubject(
                id, subject, authentication.getName());
    }

    @DeleteMapping("/{id}")
    public String deleteSubject(
            @PathVariable Long id,
            Authentication authentication) {

        subjectService.deleteSubject(id, authentication.getName());

        return "Subject deleted successfully";
    }
}