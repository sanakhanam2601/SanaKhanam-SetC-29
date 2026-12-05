
package com.example.demo.DAO;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.demo.Model.InternshipEntity;
import com.example.demo.Repository.InternshipRepository;

@Component
public class InternshipDAO {

    @Autowired
    InternshipRepository repo;

    // POST - Add internship
    public InternshipEntity addInternship(InternshipEntity internship) {

        validateInternship(internship);

        return repo.save(internship);
    }

    // GET - Display all internships
    public List<InternshipEntity> getAllInternships() {

        return repo.findAll();
    }

    // GET - Display internship by ID
    public InternshipEntity getInternshipById(Long id) {

        Optional<InternshipEntity> internship = repo.findById(id);

        return internship.orElseThrow(() ->
                new RuntimeException("Internship not found with ID: " + id));
    }

    // DELETE - Delete internship
    public void deleteInternship(Long id) {

        if (!repo.existsById(id)) {
            throw new RuntimeException("Internship not found with ID: " + id);
        }

        repo.deleteById(id);
    }

    // PUT - Update internship
    public InternshipEntity updateInternship(
            Long id, InternshipEntity newInternship) {

        InternshipEntity oldInternship = getInternshipById(id);

        validateInternship(newInternship);

        oldInternship.setInternshipTitle(newInternship.getInternshipTitle());
        oldInternship.setCompanyName(newInternship.getCompanyName());
        oldInternship.setDomain(newInternship.getDomain());
        oldInternship.setDurationMonths(newInternship.getDurationMonths());
        oldInternship.setStipend(newInternship.getStipend());
        oldInternship.setWorkMode(newInternship.getWorkMode());
        oldInternship.setApplicationDeadline(
                newInternship.getApplicationDeadline());

        return repo.save(oldInternship);
    }

    // Validation
    private void validateInternship(InternshipEntity internship) {

        if (internship.getInternshipTitle() == null ||
                internship.getInternshipTitle().isBlank()) {
            throw new IllegalArgumentException("Internship title is required");
        }

        if (internship.getCompanyName() == null ||
                internship.getCompanyName().isBlank()) {
            throw new IllegalArgumentException("Company name is required");
        }

        if (internship.getDomain() == null ||
                internship.getDomain().isBlank()) {
            throw new IllegalArgumentException("Domain is required");
        }

        if (internship.getDurationMonths() == null ||
                internship.getDurationMonths() <= 0) {
            throw new IllegalArgumentException("Duration must be greater than zero");
        }

        if (internship.getStipend() == null ||
                internship.getStipend() < 0) {
            throw new IllegalArgumentException("Stipend cannot be negative");
        }

        if (internship.getWorkMode() == null ||
                internship.getWorkMode().isBlank()) {
            throw new IllegalArgumentException("Work mode is required");
        }

        if (internship.getApplicationDeadline() == null) {
            throw new IllegalArgumentException("Application deadline is required");
        }
    }
}
