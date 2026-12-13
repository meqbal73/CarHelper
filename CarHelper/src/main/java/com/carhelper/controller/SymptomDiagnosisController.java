package com.carhelper.controller;

import com.carhelper.dto.SymptomRequest;
import com.carhelper.service.HistoryService;
import com.carhelper.service.SymptomDiagnosisService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** POST /api/diagnosis/symptoms — the endpoint the "Problem Analysis" page calls. */
@RestController
@RequestMapping("/api/diagnosis")
@CrossOrigin(origins = "*")
public class SymptomDiagnosisController {
    private final SymptomDiagnosisService symptomDiagnosisService;
    private final HistoryService historyService;

    public SymptomDiagnosisController(SymptomDiagnosisService symptomDiagnosisService, HistoryService historyService) {
        this.symptomDiagnosisService = symptomDiagnosisService;
        this.historyService = historyService;
    }

    @PostMapping("/symptoms")
    public ResponseEntity<?> analyze(@RequestBody SymptomRequest request) {
        try {
            String result = symptomDiagnosisService.analyze(request);

            String input = request.getBrand() + " " + request.getModel() + " " + request.getYear()
                    + ", symptoms: " + request.getSymptoms();
            historyService.saveHistory(request.getUserId(), "Problem Analysis", input, result);

            return ResponseEntity.ok(Map.of("result", result));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(AuthController.error(e.getMessage()));
        }
    }
}
