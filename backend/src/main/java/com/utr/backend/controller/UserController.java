package com.utr.backend.controller;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import com.utr.backend.model.User;
import com.utr.backend.repository.UserRepository;

import java.util.*;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    @Autowired
    private UserRepository userRepository;

   
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

   
    @PostMapping
    public User addUser(@RequestBody User user) {
        return userRepository.save(user);
    }

 
    @DeleteMapping("/users/{id}")
public ResponseEntity<?> deleteUser(@PathVariable Long id) {

   
    String email = (String) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();

    User currentUser = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

    User targetUser = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Target user not found"));

    
    if (!currentUser.getRole().equals("SUPER_ADMIN") &&
        targetUser.getRole().equals("SUPER_ADMIN")) {
        return ResponseEntity.status(403).body("Cannot delete SUPER_ADMIN");
    }

    
    if (currentUser.getEmail().equals(targetUser.getEmail())) {
        return ResponseEntity.status(403).body("You cannot delete yourself");
    }

    if (currentUser.getRole().equals("ADMIN")) {
        if (!currentUser.getBranch().equals(targetUser.getBranch())) {
            return ResponseEntity.status(403).body("Cannot delete other branch users");
        }
    }

    userRepository.delete(targetUser);

    return ResponseEntity.ok("User deleted");
}
}