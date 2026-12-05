package com.placementtracker.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.StudySession;

public interface StudyRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByUser_Id(Long userId);

    Optional<StudySession> findByIdAndUser_Id(Long id, Long userId);
}