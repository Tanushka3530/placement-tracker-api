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

import com.placementtracker.entity.StudySession;
import com.placementtracker.service.StudyService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/study")
public class StudyController {

    private final StudyService studyService;

    public StudyController(StudyService studyService) {
        this.studyService = studyService;
    }

    // Add a study session
    @PostMapping
    public StudySession addStudySession(
            @Valid @RequestBody StudySession session,
            Authentication authentication) {

        return studyService.addStudySession(
                session, authentication.getName());
    }

    // Get all study sessions
    @GetMapping
    public List<StudySession> getAllStudySessions(
            Authentication authentication) {

        return studyService.getAllSessions(authentication.getName());
    }

    // Get study session by ID
    @GetMapping("/{id}")
    public StudySession getStudySessionById(
            @PathVariable Long id,
            Authentication authentication) {

        return studyService.getSessionById(
                id, authentication.getName());
    }

    // Update study session
    @PutMapping("/{id}")
    public StudySession updateStudySession(
            @PathVariable Long id,
            @Valid @RequestBody StudySession session,
            Authentication authentication) {

        return studyService.updateSession(
                id, session, authentication.getName());
    }

    // Delete study session
    @DeleteMapping("/{id}")
    public String deleteStudySession(
            @PathVariable Long id,
            Authentication authentication) {

        studyService.deleteSession(id, authentication.getName());

        return "Study session deleted successfully!";
    }
}