package com.placementtracker.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.DsaProblem;
import com.placementtracker.entity.User;
import com.placementtracker.repository.DsaRepository;
import com.placementtracker.repository.UserRepository;

@Service
public class DsaService {

    private final DsaRepository dsaRepository;
    private final UserRepository userRepository;

    public DsaService(
            DsaRepository dsaRepository,
            UserRepository userRepository) {

        this.dsaRepository = dsaRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    // Add a new DSA problem
    public DsaProblem addProblem(DsaProblem problem, String email) {

        User user = getUser(email);
        problem.setUser(user);

        return dsaRepository.save(problem);
    }

    // Get all DSA problems belonging to the logged-in user
    public List<DsaProblem> getAllProblems(String email) {

        User user = getUser(email);

        return dsaRepository.findByUser_Id(user.getId());
    }

    // Get DSA problem by ID
    public DsaProblem getProblemById(Long id, String email) {

        User user = getUser(email);

        return dsaRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "DSA problem not found"));
    }

    // Update DSA problem
    public DsaProblem updateProblem(
            Long id, DsaProblem updatedProblem, String email) {

        User user = getUser(email);

        DsaProblem existingProblem = dsaRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "DSA problem not found"));

        existingProblem.setProblemName(updatedProblem.getProblemName());
        existingProblem.setTopic(updatedProblem.getTopic());
        existingProblem.setDifficulty(updatedProblem.getDifficulty());
        existingProblem.setSolved(updatedProblem.getSolved());

        return dsaRepository.save(existingProblem);
    }

    // Delete DSA problem
    public void deleteProblem(Long id, String email) {

        User user = getUser(email);

        DsaProblem existingProblem = dsaRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "DSA problem not found"));

        dsaRepository.delete(existingProblem);
    }
}