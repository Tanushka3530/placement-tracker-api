
package com.placementtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.Subject;
import com.placementtracker.repository.SubjectRepository;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;

    public SubjectService(SubjectRepository subjectRepository) {
        this.subjectRepository = subjectRepository;
    }

    // Add a new subject
    public Subject addSubject(Subject subject) {
        return subjectRepository.save(subject);
    }

    // Get all subjects
    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }

    // Get subject by ID
    public Subject getSubjectById(Long id) {
        return subjectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subject not found"));
    }

    // Update subject
    public Subject updateSubject(Long id, Subject updatedSubject) {

        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subject not found"));

        existingSubject.setName(updatedSubject.getName());
        existingSubject.setTotalTopics(updatedSubject.getTotalTopics());
        existingSubject.setCompletedTopics(updatedSubject.getCompletedTopics());

        return subjectRepository.save(existingSubject);
    }

    // Delete subject
    public void deleteSubject(Long id) {

        Subject existingSubject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subject not found"));

        subjectRepository.delete(existingSubject);
    }
}
