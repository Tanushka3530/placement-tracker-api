package com.placementtracker.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.Company;

public interface CompanyRepository extends JpaRepository<Company, Long> {

    List<Company> findByUser_Id(Long userId);

    Optional<Company> findByIdAndUser_Id(Long id, Long userId);

    long countByUser_Id(Long userId);
}