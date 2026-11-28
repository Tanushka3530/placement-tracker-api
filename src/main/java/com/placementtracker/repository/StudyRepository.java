package com.placementtracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.placementtracker.entity.StudySession;

public interface StudyRepository extends JpaRepository<StudySession, Long> {

}