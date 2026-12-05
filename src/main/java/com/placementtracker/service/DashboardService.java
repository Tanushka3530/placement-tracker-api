package com.placementtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.placementtracker.dto.DashboardResponse;
import com.placementtracker.entity.DsaProblem;
import com.placementtracker.entity.StudySession;
import com.placementtracker.entity.User;
import com.placementtracker.repository.CompanyRepository;
import com.placementtracker.repository.DsaRepository;
import com.placementtracker.repository.StudyRepository;
import com.placementtracker.repository.SubjectRepository;
import com.placementtracker.repository.UserRepository;

@Service
public class DashboardService {

    private final SubjectRepository subjectRepository;
    private final DsaRepository dsaRepository;
    private final StudyRepository studyRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    public DashboardService(
            SubjectRepository subjectRepository,
            DsaRepository dsaRepository,
            StudyRepository studyRepository,
            CompanyRepository companyRepository,
            UserRepository userRepository) {

        this.subjectRepository = subjectRepository;
        this.dsaRepository = dsaRepository;
        this.studyRepository = studyRepository;
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
    }

    public DashboardResponse getDashboardData(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Long userIdValue = user.getId();

        if (userIdValue == null) {
            throw new IllegalStateException("User ID cannot be null");
        }

        long userId = userIdValue;

        DashboardResponse response = new DashboardResponse();

        response.setTotalSubjects(subjectRepository.countByUser_Id(userId));

        List<DsaProblem> problems = dsaRepository.findByUser_Id(userId);

        long totalProblems = problems.size();

        long solvedProblems = problems.stream()
                .filter(problem -> Boolean.TRUE.equals(problem.getSolved()))
                .count();

        response.setTotalDsaProblems(totalProblems);
        response.setSolvedProblems(solvedProblems);

        double percentage = 0.0;

        if (totalProblems > 0) {
            percentage = (solvedProblems * 100.0) / totalProblems;
        }

        response.setSolvedPercentage(percentage);

        List<StudySession> sessions = studyRepository.findByUser_Id(userId);

        double totalHours = sessions.stream()
                .mapToDouble(session -> {
                    Double hours = session.getHours();
                    return hours == null ? 0.0 : hours;
                })
                .sum();

        response.setTotalStudyHours(totalHours);

        response.setTotalCompanies(companyRepository.countByUser_Id(userId));

        return response;
    }
}