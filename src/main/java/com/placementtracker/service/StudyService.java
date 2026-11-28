
package com.placementtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.StudySession;
import com.placementtracker.repository.StudyRepository;

@Service
public class StudyService {

    private final StudyRepository studyRepository;

    public StudyService(StudyRepository studyRepository) {
        this.studyRepository = studyRepository;
    }

    // Add a new study session
    public StudySession addStudySession(StudySession session) {
        return studyRepository.save(session);
    }

    // Get all study sessions
    public List<StudySession> getAllSessions() {
        return studyRepository.findAll();
    }

    // Get study session by ID
    public StudySession getSessionById(Long id) {
        return studyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Study session not found"));
    }

    // Update study session
    public StudySession updateSession(Long id, StudySession updatedSession) {

        StudySession existingSession = studyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Study session not found"));

        existingSession.setStudyDate(updatedSession.getStudyDate());
        existingSession.setHours(updatedSession.getHours());
        existingSession.setActivity(updatedSession.getActivity());

        return studyRepository.save(existingSession);
    }

    // Delete study session
    public void deleteSession(Long id) {

        StudySession existingSession = studyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Study session not found"));

        studyRepository.delete(existingSession);
    }
}
