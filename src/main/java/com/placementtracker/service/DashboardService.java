package com.placementtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.placementtracker.dto.DashboardResponse;
import com.placementtracker.entity.DsaProblem;
import com.placementtracker.entity.StudySession;
import com.placementtracker.repository.SubjectRepository;
import com.placementtracker.repository.DsaRepository;
import com.placementtracker.repository.StudyRepository;
import com.placementtracker.repository.CompanyRepository;

@Service
public class DashboardService {

    private final SubjectRepository subjectRepository;
    private final DsaRepository dsaRepository;
    private final StudyRepository studyRepository;
    private final CompanyRepository companyRepository;

    public DashboardService(
            SubjectRepository subjectRepository,
            DsaRepository dsaRepository,
            StudyRepository studyRepository,
            CompanyRepository companyRepository) {

        this.subjectRepository = subjectRepository;
        this.dsaRepository = dsaRepository;
        this.studyRepository = studyRepository;
        this.companyRepository = companyRepository;
    }

    public DashboardResponse getDashboardData() {

        DashboardResponse response = new DashboardResponse();

        // Count total subjects
        response.setTotalSubjects(subjectRepository.count());

        // Get all DSA problems
        List<DsaProblem> problems = dsaRepository.findAll();

        // Count total DSA problems
        long totalProblems = problems.size();

        // Count solved problems
        long solvedProblems = problems.stream()
                .filter(problem -> Boolean.TRUE.equals(problem.getSolved()))
                .count();

        response.setTotalDsaProblems(totalProblems);
        response.setSolvedProblems(solvedProblems);

        // Calculate solved percentage
        double percentage = 0;

        if (totalProblems > 0) {
            percentage = (solvedProblems * 100.0) / totalProblems;
        }

        response.setSolvedPercentage(percentage);

        // Calculate total study hours
        List<StudySession> sessions = studyRepository.findAll();

        double totalHours = sessions.stream()
                .mapToDouble(session -> session.getHours() == null ? 0.0 : session.getHours())
                .sum();

        response.setTotalStudyHours(totalHours);

        // Count total company applications
        response.setTotalCompanies(companyRepository.count());

        return response;
    }
}