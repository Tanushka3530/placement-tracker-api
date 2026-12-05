package com.placementtracker.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.placementtracker.entity.Company;
import com.placementtracker.entity.User;
import com.placementtracker.repository.CompanyRepository;
import com.placementtracker.repository.UserRepository;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    public CompanyService(
            CompanyRepository companyRepository,
            UserRepository userRepository) {

        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    // Add a new company
    public Company addCompany(Company company, String email) {

        User user = getUser(email);
        company.setUser(user);

        return companyRepository.save(company);
    }

    // Get all companies belonging to the logged-in user
    public List<Company> getAllCompanies(String email) {

        User user = getUser(email);

        return companyRepository.findByUser_Id(user.getId());
    }

    // Get company by ID
    public Company getCompanyById(Long id, String email) {

        User user = getUser(email);

        return companyRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));
    }

    // Update company
    public Company updateCompany(
            Long id, Company updatedCompany, String email) {

        User user = getUser(email);

        Company existingCompany = companyRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));

        existingCompany.setCompanyName(updatedCompany.getCompanyName());
        existingCompany.setApplicationStatus(updatedCompany.getApplicationStatus());
        existingCompany.setInterviewRounds(updatedCompany.getInterviewRounds());

        return companyRepository.save(existingCompany);
    }

    // Delete company
    public void deleteCompany(Long id, String email) {

        User user = getUser(email);

        Company existingCompany = companyRepository
                .findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Company not found"));

        companyRepository.delete(existingCompany);
    }
}