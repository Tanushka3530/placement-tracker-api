package com.placementtracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Long> {

}