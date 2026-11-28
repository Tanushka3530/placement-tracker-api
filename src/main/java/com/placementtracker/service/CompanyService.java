
package com.placementtracker.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.Company;
import com.placementtracker.repository.CompanyRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    // Add a new company
    public Company addCompany(Company company) {
        return companyRepository.save(company);
    }

    // Get all companies
    public List<Company> getAllCompanies() {
        return companyRepository.findAll();
    }

    // Get company by ID
    public Company getCompanyById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));
    }

    // Update company
    public Company updateCompany(Long id, Company updatedCompany) {

        Company existingCompany = companyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));

        existingCompany.setCompanyName(updatedCompany.getCompanyName());
        existingCompany.setApplicationStatus(updatedCompany.getApplicationStatus());
        existingCompany.setInterviewRounds(updatedCompany.getInterviewRounds());

        return companyRepository.save(existingCompany);
    }

    // Delete company
    public void deleteCompany(Long id) {

        Company existingCompany = companyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));

        companyRepository.delete(existingCompany);
    }
}
