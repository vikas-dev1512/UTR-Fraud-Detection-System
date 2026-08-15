package com.utr.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;


import com.utr.backend.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
    Optional<User> findByBranch(String branch);
    
}