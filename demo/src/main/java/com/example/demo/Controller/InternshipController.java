
package com.example.demo.Controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.Model.InternshipEntity;
import com.example.demo.Service.InternshipService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/internships")
public class InternshipController {

    @Autowired
    InternshipService service;

    // POST - Add internship
    @PostMapping
    public ResponseEntity<?> addInternship(
            @RequestBody InternshipEntity internship) {

        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(service.addInternship(internship));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to add internship: " + e.getMessage());
        }
    }

    // GET - Display all internships
    @GetMapping
    public ResponseEntity<List<InternshipEntity>> getAllInternships() {

        return ResponseEntity.ok(service.getAllInternships());
    }

    // GET - Display internship by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getInternshipById(@PathVariable Long id) {

        try {
            return ResponseEntity.ok(service.getInternshipById(id));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // DELETE - Delete internship
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteInternship(@PathVariable Long id) {

        try {
            service.deleteInternship(id);

            return ResponseEntity.ok("Internship deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // PUT - Update internship
    @PutMapping("/{id}")
    public ResponseEntity<?> updateInternship(
            @PathVariable Long id,
            @RequestBody InternshipEntity internship) {

        try {
            return ResponseEntity.ok(
                    service.updateInternship(id, internship));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to update internship: " + e.getMessage());
        }
    }
}
