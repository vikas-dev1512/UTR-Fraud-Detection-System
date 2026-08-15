package com.utr.backend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.*;
import com.utr.backend.model.Payment;
import com.utr.backend.model.User;
import com.utr.backend.repository.PaymentRepository;
import com.utr.backend.repository.UserRepository;
import com.utr.backend.security.JwtUtil;

@RestController
@RequestMapping("/payments")
@CrossOrigin(origins = "http://localhost:3000")
public class TestController {
      
    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    
    
    @GetMapping("/")
    public String home() {
        return "Backend running 🚀";
    }
    
   
    @PostMapping("/login")
    public Object login(@RequestBody Map<String, String> req) {

        String email = req.get("email");
        String password = req.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isPresent()) {
            User user = userOpt.get();

            if (user.getPassword().equals(password)) {

                String token = jwtUtil.generateToken(email, user.getRole());
return Map.of(
    "status", "SUCCESS",   
    "token", token,
    "role", user.getRole(),
    "branch", user.getBranch() == null ? "ALL" : user.getBranch(),
    "name", user.getEmail()
);
            }
        }

        return Map.of("status", "FAIL");
    }

   
    @GetMapping("/payments/{utr}")
public List<Payment> getByUtr(@PathVariable String utr) {
    String clean = utr.trim().toUpperCase();
    System.out.println("🔍 SEARCH UTR: " + clean);

    List<Payment> list = paymentRepository.findByUtrIgnoreCase(clean);

    System.out.println("RESULT SIZE: " + list.size());

    return list;
}
    
  @PutMapping("/mark-fraud/{utr}")
public String markFraud(@PathVariable String utr) {
     
  String clean = utr.trim().toUpperCase();
List<Payment> list = paymentRepository.findByUtrIgnoreCase(clean);

    if (list.isEmpty()) {
        return "UTR not found";
    }

    
    Payment p = list.get(0);

    p.setStatus("FRAUD");
    paymentRepository.save(p);

    
   messagingTemplate.convertAndSend("/topic/payments", p);
    System.out.println("🔥 FRAUD SENT: " + p.getUtr() + " " + p.getName());

    return "Marked as FRAUD";
}
   @GetMapping("/get/{utr}")
public Payment getSingleByUtr(@PathVariable String utr) {

    String clean = utr.trim().toUpperCase();

    List<Payment> list = paymentRepository.findByUtrIgnoreCase(clean);

    if (list.isEmpty()) {
        throw new RuntimeException("UTR not found");
    }

    return list.get(0);
}
    
    @PutMapping("/update-status/{id}")
    public Payment updateStatus(@PathVariable Long id, @RequestBody Map<String, String> req) {

        Payment p = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Not found"));

        String status = req.get("status");
        String newUtr = req.get("utr");

        
        if (newUtr != null && !newUtr.isEmpty()) {

            String cleanNew = newUtr.trim().toUpperCase();
            String oldUtr = p.getUtr();

       
            List<Payment> sameList = paymentRepository.findByUtrIgnoreCase(oldUtr);

            for (Payment pay : sameList) {
    pay.setUtr(cleanNew);
    pay.setStatus("SAFE");

    Payment updated = paymentRepository.save(pay);

  
    messagingTemplate.convertAndSend("/topic/payments", updated);
}

return p;
        }

        p.setStatus(status);
Payment saved = paymentRepository.save(p);


messagingTemplate.convertAndSend("/topic/payments", saved);

return saved;
    }
   
@PostMapping
public ResponseEntity<?> savePayment(
        @RequestBody Payment p,
        @RequestHeader("Authorization") String token) {

    
    token = token.substring(7);

    
    String email = jwtUtil.validateToken(token).getSubject();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

    String clean = p.getUtr().trim().toUpperCase();
    p.setUtr(clean);

    List<Payment> list = paymentRepository.findByUtrIgnoreCase(clean);

    if (!list.isEmpty()) {
        return ResponseEntity.status(409).body("Duplicate UTR found");
    }

    p.setStatus("SAFE");

  
    p.setBranch(user.getBranch());

    Payment saved = paymentRepository.save(p);

    messagingTemplate.convertAndSend("/topic/update", saved);

    return ResponseEntity.ok(saved);
}
    @GetMapping("/fraud")
    public List<Payment> getFraudPayments() {
        return paymentRepository.findByStatus("FRAUD");
    }
  

    @GetMapping("/stats")
    public Map<String, Object> getStats() {

        List<Payment> all = paymentRepository.findAll();
        List<Payment> fraud = paymentRepository.findByStatus("FRAUD");
        //List<Payment> pending = paymentRepository.findByStatus("PENDING");

        return Map.of(
                "total", all.size(),
                "fraud", fraud.size()
        );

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
    @DeleteMapping("/delete/utr/{utr}")
public String delete(@PathVariable String utr) {
    List<Payment> list = paymentRepository.findByUtrIgnoreCase(utr);
    paymentRepository.deleteAll(list);
    return "Deleted";
}
    @GetMapping("/debug")
public List<Payment> debugAll() {
    List<Payment> list = paymentRepository.findAll();
    System.out.println("🔥 TOTAL DB RECORDS: " + list.size());
    return list;
}
@GetMapping("/usn/{usn}")
public List<Payment> getPaymentsByUsn(@PathVariable String usn) {
    return paymentRepository.findByUsnIgnoreCase(usn);
}
@GetMapping("/all")
public List<Payment> getAllPayments(
        @RequestHeader("Authorization") String token) {

    token = token.substring(7);

    String email = jwtUtil.validateToken(token).getSubject();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));

    if ("SUPER_ADMIN".equals(user.getRole())) {
        return paymentRepository.findAll();
    }

    return paymentRepository.findByBranch(user.getBranch());
}


}