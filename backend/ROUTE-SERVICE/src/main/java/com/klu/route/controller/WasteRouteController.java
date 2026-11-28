package com.klu.route.controller;

import com.klu.route.entity.WasteRoute;
import com.klu.route.repository.WasteRouteRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class WasteRouteController {

    private final WasteRouteRepository repository;

    public WasteRouteController(WasteRouteRepository repository) {
        this.repository = repository;
    }

    @PostMapping("/api/routes")
    public WasteRoute addRoute(@RequestBody WasteRoute route) {
        return repository.save(route);
    }

    @GetMapping({"/", "/api/routes", "/actuator/info"})
    public List<WasteRoute> getAllRoutes() {
        return repository.findAll();
    }

    @GetMapping("/api/routes/{id}")
    public WasteRoute getRouteById(@PathVariable Long id) {
        return repository.findById(id).orElse(null);
    }

    @DeleteMapping("/api/routes/{id}")
    public String deleteRoute(@PathVariable Long id) {
        repository.deleteById(id);
        return "Route deleted successfully";
    }
}
