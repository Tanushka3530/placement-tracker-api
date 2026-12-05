package com.placementtracker.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.DsaProblem;

public interface DsaRepository extends JpaRepository<DsaProblem, Long> {

    List<DsaProblem> findByUser_Id(Long userId);

    Optional<DsaProblem> findByIdAndUser_Id(Long id, Long userId);
}