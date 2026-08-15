package com.utr.backend.dto;

public class PaymentRequest {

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

  
    public String getUtr() { return utr; }
    public double getAmount() { return amount; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getBranch() { return branch; }
    public String getSemester() { return semester; }  
    public String getSec() { return sec; }            
    public String getPurpose() { return purpose; }
    public String getUsn() { return usn; }

   
    public void setUtr(String utr) { this.utr = utr; }
    public void setAmount(double amount) { this.amount = amount; }
    public void setName(String name) { this.name = name; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setBranch(String branch) { this.branch = branch; }
    public void setSemester(String semester) { this.semester = semester; } 
    public void setSec(String sec) { this.sec = sec; }                     
    public void setPurpose(String purpose) { this.purpose = purpose; }
    public void setUsn(String usn) { this.usn = usn; }
}