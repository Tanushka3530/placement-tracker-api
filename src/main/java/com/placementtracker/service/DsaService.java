
package com.placementtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.DsaProblem;
import com.placementtracker.repository.DsaRepository;

@Service
public class DsaService {

    private final DsaRepository dsaRepository;

    public DsaService(DsaRepository dsaRepository) {
        this.dsaRepository = dsaRepository;
    }

    // Add a new DSA problem
    public DsaProblem addProblem(DsaProblem problem) {
        return dsaRepository.save(problem);
    }

    // Get all DSA problems
    public List<DsaProblem> getAllProblems() {
        return dsaRepository.findAll();
    }

    // Get DSA problem by ID
    public DsaProblem getProblemById(Long id) {
        return dsaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "DSA problem not found"));
    }

    // Update DSA problem
    public DsaProblem updateProblem(Long id, DsaProblem updatedProblem) {

        DsaProblem existingProblem = dsaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "DSA problem not found"));

        existingProblem.setProblemName(updatedProblem.getProblemName());
        existingProblem.setTopic(updatedProblem.getTopic());
        existingProblem.setDifficulty(updatedProblem.getDifficulty());
        existingProblem.setSolved(updatedProblem.getSolved());

        return dsaRepository.save(existingProblem);
    }

    // Delete DSA problem
    public void deleteProblem(Long id) {

        DsaProblem existingProblem = dsaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "DSA problem not found"));

        dsaRepository.delete(existingProblem);
    }
}
