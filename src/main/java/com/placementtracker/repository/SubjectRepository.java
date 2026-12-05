package com.placementtracker.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.Subject;

public interface SubjectRepository extends JpaRepository<Subject, Long> {

    List<Subject> findByUser_Id(Long userId);

    java.util.Optional<Subject> findByIdAndUser_Id(Long id, Long userId);

    long countByUser_Id(Long userId);
}
