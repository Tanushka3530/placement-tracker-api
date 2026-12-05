package com.placementtracker.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.placementtracker.entity.Company;
import com.placementtracker.service.CompanyService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    // Add a company
    @PostMapping
    public Company addCompany(
            @Valid @RequestBody Company company,
            Authentication authentication) {

        return companyService.addCompany(
                company, authentication.getName());
    }

    // Get all companies
    @GetMapping
    public List<Company> getAllCompanies(Authentication authentication) {

        return companyService.getAllCompanies(authentication.getName());
    }

    // Get company by ID
    @GetMapping("/{id}")
    public Company getCompanyById(
            @PathVariable Long id,
            Authentication authentication) {

        return companyService.getCompanyById(
                id, authentication.getName());
    }

    // Update company
    @PutMapping("/{id}")
    public Company updateCompany(
            @PathVariable Long id,
            @Valid @RequestBody Company company,
            Authentication authentication) {

        return companyService.updateCompany(
                id, company, authentication.getName());
    }

    // Delete company
    @DeleteMapping("/{id}")
    public String deleteCompany(
            @PathVariable Long id,
            Authentication authentication) {

        companyService.deleteCompany(id, authentication.getName());

        return "Company deleted successfully!";
    }
}