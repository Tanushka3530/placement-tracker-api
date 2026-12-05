package com.placementtracker.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.StudySession;
import com.placementtracker.entity.User;
import com.placementtracker.repository.StudyRepository;
import com.placementtracker.repository.UserRepository;

@Service
public class StudyService {

    private final StudyRepository studyRepository;
    private final UserRepository userRepository;

    public StudyService(
            StudyRepository studyRepository,
            UserRepository userRepository) {

        this.studyRepository = studyRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    // Add a new study session
    public StudySession addStudySession(StudySession session, String email) {

        User user = getUser(email);
        session.setUser(user);

        return studyRepository.save(session);
    }

    // Get all study sessions belonging to the logged-in user
    public List<StudySession> getAllSessions(String email) {

        User user = getUser(email);

        return studyRepository.findByUser_Id(user.getId());
    }

    // Get study session by ID
    public StudySession getSessionById(Long id, String email) {

        User user = getUser(email);

        return studyRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Study session not found"));
    }

    // Update study session
    public StudySession updateSession(
            Long id, StudySession updatedSession, String email) {

        User user = getUser(email);

        StudySession existingSession = studyRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Study session not found"));

        existingSession.setStudyDate(updatedSession.getStudyDate());
        existingSession.setHours(updatedSession.getHours());
        existingSession.setActivity(updatedSession.getActivity());

        return studyRepository.save(existingSession);
    }

    // Delete study session
    public void deleteSession(Long id, String email) {

        User user = getUser(email);

        StudySession existingSession = studyRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Study session not found"));

        studyRepository.delete(existingSession);
    }
}