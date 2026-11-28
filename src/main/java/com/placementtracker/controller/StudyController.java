
package com.placementtracker.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.placementtracker.entity.StudySession;
import com.placementtracker.service.StudyService;

@RestController
@RequestMapping("/api/study")
public class StudyController {

    private final StudyService studyService;

    public StudyController(StudyService studyService) {
        this.studyService = studyService;
    }

    // Add a study session
    @PostMapping
    public StudySession addStudySession(@Valid @RequestBody StudySession session) {
        return studyService.addStudySession(session);
    }

    // Get all study sessions
    @GetMapping
    public List<StudySession> getAllStudySessions() {
        return studyService.getAllSessions();
    }

    // Get study session by ID
    @GetMapping("/{id}")
    public StudySession getStudySessionById(@PathVariable Long id) {
        return studyService.getSessionById(id);
    }

    // Update study session
    @PutMapping("/{id}")
    public StudySession updateStudySession(
            @PathVariable Long id,
            @Valid @RequestBody StudySession session) {

        return studyService.updateSession(id, session);
    }

    // Delete study session
    @DeleteMapping("/{id}")
    public String deleteStudySession(@PathVariable Long id) {
        studyService.deleteSession(id);
        return "Study session deleted successfully!";
    }
}
