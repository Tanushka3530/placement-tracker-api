package com.placementtracker.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.Subject;
import com.placementtracker.entity.User;
import com.placementtracker.repository.SubjectRepository;
import com.placementtracker.repository.UserRepository;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;

    public SubjectService(
            SubjectRepository subjectRepository,
            UserRepository userRepository) {

        this.subjectRepository = subjectRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    // Add a new subject
    public Subject addSubject(Subject subject, String email) {

        User user = getUser(email);
        subject.setUser(user);

        return subjectRepository.save(subject);
    }

    // Get all subjects belonging to the logged-in user
    public List<Subject> getAllSubjects(String email) {

        User user = getUser(email);

        return subjectRepository.findByUser_Id(user.getId());
    }

    // Get subject by ID belonging to the logged-in user
    public Subject getSubjectById(Long id, String email) {

        User user = getUser(email);

        return subjectRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subject not found"));
    }

    // Update subject
    public Subject updateSubject(
            Long id, Subject updatedSubject, String email) {

        User user = getUser(email);

        Subject existingSubject = subjectRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subject not found"));

        existingSubject.setName(updatedSubject.getName());
        existingSubject.setTotalTopics(updatedSubject.getTotalTopics());
        existingSubject.setCompletedTopics(updatedSubject.getCompletedTopics());

        return subjectRepository.save(existingSubject);
    }

    // Delete subject
    public void deleteSubject(Long id, String email) {

        User user = getUser(email);

        Subject existingSubject = subjectRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subject not found"));

        subjectRepository.delete(existingSubject);
    }
}