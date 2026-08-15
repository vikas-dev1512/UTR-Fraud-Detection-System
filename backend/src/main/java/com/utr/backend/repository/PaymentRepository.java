package com.utr.backend.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.utr.backend.model.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    boolean existsByUtr(String utr);

   
    List<Payment> findByUtrIgnoreCase(String utr);
    
  
    List<Payment> findByUsnIgnoreCase(String usn);
    List<Payment> findByStatus(String status);
    List<Payment> findByBranch(String branch);
}