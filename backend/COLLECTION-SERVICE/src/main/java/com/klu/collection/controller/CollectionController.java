package com.klu.collection.controller;

import com.klu.collection.entity.CollectionRecord;
import com.klu.collection.repository.CollectionRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class CollectionController {

    private final CollectionRepository repository;

    public CollectionController(CollectionRepository repository) {
        this.repository = repository;
    }

    @PostMapping("/api/collections")
    public CollectionRecord addCollection(
            @RequestBody CollectionRecord record) {
        return repository.save(record);
    }

    @GetMapping({"/", "/api/collections", "/actuator/info"})
    public List<CollectionRecord> getAllCollections() {
        return repository.findAll();
    }

    @GetMapping("/api/collections/{id}")
    public CollectionRecord getById(@PathVariable Long id) {
        return repository.findById(id).orElse(null);
    }

    @DeleteMapping("/api/collections/{id}")
    public String deleteCollection(@PathVariable Long id) {
        repository.deleteById(id);
        return "Collection deleted successfully";
    }
}
