package com.placementtracker.dto;

public class DashboardResponse {

    private long totalSubjects;

    private long totalDsaProblems;

    private long solvedProblems;

    private double solvedPercentage;

    private double totalStudyHours;

    private long totalCompanies;

    public DashboardResponse() {
    }

    public long getTotalSubjects() {
        return totalSubjects;
    }

    public void setTotalSubjects(long totalSubjects) {
        this.totalSubjects = totalSubjects;
    }

    public long getTotalDsaProblems() {
        return totalDsaProblems;
    }

    public void setTotalDsaProblems(long totalDsaProblems) {
        this.totalDsaProblems = totalDsaProblems;
    }

    public long getSolvedProblems() {
        return solvedProblems;
    }

    public void setSolvedProblems(long solvedProblems) {
        this.solvedProblems = solvedProblems;
    }

    public double getSolvedPercentage() {
        return solvedPercentage;
    }

    public void setSolvedPercentage(double solvedPercentage) {
        this.solvedPercentage = solvedPercentage;
    }

    public double getTotalStudyHours() {
        return totalStudyHours;
    }

    public void setTotalStudyHours(double totalStudyHours) {
        this.totalStudyHours = totalStudyHours;
    }

    public long getTotalCompanies() {
        return totalCompanies;
    }

    public void setTotalCompanies(long totalCompanies) {
        this.totalCompanies = totalCompanies;
    }
}