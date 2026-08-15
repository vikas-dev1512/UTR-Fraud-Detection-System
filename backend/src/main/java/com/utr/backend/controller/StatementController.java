package com.utr.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;

@RestController
@RequestMapping("/statement")
@CrossOrigin("*")
public class StatementController {

  private final String UPLOAD_DIR =
        System.getProperty("user.dir") + "/statements/";

   @PostMapping("/upload")
public ResponseEntity<?> uploadStatement(
        @RequestParam("file") MultipartFile file
) {

    try {

        // ✅ validate file
        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body("No file selected");
        }

        // ✅ only pdf allowed
        if (!file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            return ResponseEntity.badRequest()
                    .body("Only PDF files allowed");
        }

        // ✅ create folder
        File folder = new File(UPLOAD_DIR);

        if (!folder.exists()) {
            folder.mkdirs();
        }

        // ✅ file path
        String fileName = System.currentTimeMillis()
                + "_"
                + file.getOriginalFilename();

        File dest = new File(folder, fileName);

        // ✅ save file
        file.transferTo(dest);

        return ResponseEntity.ok(
                "Statement uploaded successfully 🚀"
        );

    } catch (Exception e) {

        e.printStackTrace();

        return ResponseEntity.internalServerError()
                .body("Upload failed ❌");
    }
}
}