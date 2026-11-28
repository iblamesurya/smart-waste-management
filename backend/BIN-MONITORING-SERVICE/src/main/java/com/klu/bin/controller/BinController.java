package com.klu.bin.controller;

import com.klu.bin.entity.Bin;
import com.klu.bin.repository.BinRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class BinController {

    private final BinRepository binRepository;

    public BinController(BinRepository binRepository) {
        this.binRepository = binRepository;
    }

    // Add a new bin
    @PostMapping("/api/bins")
    public Bin addBin(@RequestBody Bin bin) {
        return binRepository.save(bin);
    }

    // Get all bins
    @GetMapping({"/", "/api/bins", "/actuator/info"})
    public List<Bin> getAllBins() {
        return binRepository.findAll();
    }

    // Get bin by ID
    @GetMapping("/api/bins/{id}")
    public Bin getBinById(@PathVariable Long id) {
        return binRepository.findById(id).orElse(null);
    }

    // Delete bin
    @DeleteMapping("/api/bins/{id}")
    public String deleteBin(@PathVariable Long id) {
        binRepository.deleteById(id);
        return "Bin deleted successfully";
    }
}
