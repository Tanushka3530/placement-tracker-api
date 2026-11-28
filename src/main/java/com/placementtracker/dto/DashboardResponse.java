package com.placementtracker.dto;

public class DashboardResponse {

    private Long totalSubjects;

    private Long totalDsaProblems;

    private Long solvedProblems;

    private Double solvedPercentage;

    private Double totalStudyHours;

    private Long totalCompanies;

    public DashboardResponse() {
    }

    public Long getTotalSubjects() {
        return totalSubjects;
    }

    public void setTotalSubjects(Long totalSubjects) {
        this.totalSubjects = totalSubjects;
    }

    public Long getTotalDsaProblems() {
        return totalDsaProblems;
    }

    public void setTotalDsaProblems(Long totalDsaProblems) {
        this.totalDsaProblems = totalDsaProblems;
    }

    public Long getSolvedProblems() {
        return solvedProblems;
    }

    public void setSolvedProblems(Long solvedProblems) {
        this.solvedProblems = solvedProblems;
    }

    public Double getSolvedPercentage() {
        return solvedPercentage;
    }

    public void setSolvedPercentage(Double solvedPercentage) {
        this.solvedPercentage = solvedPercentage;
    }

    public Double getTotalStudyHours() {
        return totalStudyHours;
    }

    public void setTotalStudyHours(Double totalStudyHours) {
        this.totalStudyHours = totalStudyHours;
    }

    public Long getTotalCompanies() {
        return totalCompanies;
    }

    public void setTotalCompanies(Long totalCompanies) {
        this.totalCompanies = totalCompanies;
    }
}