
package com.example.demo.Service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.DAO.InternshipDAO;
import com.example.demo.Model.InternshipEntity;

@Service
public class InternshipService {

    @Autowired
    InternshipDAO dao;

    // POST
    public InternshipEntity addInternship(InternshipEntity internship) {

        return dao.addInternship(internship);
    }

    // GET all
    public List<InternshipEntity> getAllInternships() {

        return dao.getAllInternships();
    }

    // GET by ID
    public InternshipEntity getInternshipById(Long id) {

        return dao.getInternshipById(id);
    }

    // DELETE
    public void deleteInternship(Long id) {

        dao.deleteInternship(id);
    }

    // PUT
    public InternshipEntity updateInternship(
            Long id, InternshipEntity internship) {

        return dao.updateInternship(id, internship);
    }
}
