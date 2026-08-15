package com.utr.backend.model;
//import jakarta.persistence.*;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

@Entity
public class Payment {
   
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String status = "SAFE";
    private String utr;
    private double amount;
    private String name;
    private String email;
    private String phone;
    
    private String branch;
    private String semester;
    private String sec;
    private String purpose;
    private String usn;
    

    public Payment() {}

    public Long getId() { return id; }
    public String getUtr() { return utr; }
    public double getAmount() { return amount; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getStatus() { return status; }
    public String getBranch() { return branch; }
    public String getSemester() { return semester; }
    public String getSec() { return sec; }
    public String getUsn() { return usn; }
    public String getPurpose() { return purpose; }
    public void setId(Long id) { this.id = id; }
    public void setUtr(String utr) { this.utr = utr; }
    public void setAmount(double amount) { this.amount = amount; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setStatus(String status) { this.status = status; }



    public void setBranch(String branch) { this.branch = branch; }
    public void setSemester(String semester) { this.semester = semester; }
    public void setSec(String sec) { this.sec = sec; }
    public void setUsn(String usn) { this.usn = usn; }
    public void setPurpose(String purpose) { this.purpose = purpose; }

}