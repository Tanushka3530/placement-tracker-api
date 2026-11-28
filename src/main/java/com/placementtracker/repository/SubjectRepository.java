
package com.placementtracker.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.placementtracker.entity.Subject;

public interface SubjectRepository extends JpaRepository<Subject, Long> {

}
