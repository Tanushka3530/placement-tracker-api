package com.placementtracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.DsaProblem;

public interface DsaRepository extends JpaRepository<DsaProblem, Long> {

}