package com.carhelper.service;

import com.carhelper.ai.TextAiService;
import com.carhelper.dto.SymptomRequest;
import org.springframework.stereotype.Service;

/** Builds the AI prompt for the "Problem Analysis" (symptom description) feature. */
@Service
public class SymptomDiagnosisService {
    private final TextAiService textAiService;

    public SymptomDiagnosisService(TextAiService textAiService) {
        this.textAiService = textAiService;
    }

    public String analyze(SymptomRequest request) {
        if (request.getSymptoms() == null || request.getSymptoms().isBlank()) {
            throw new IllegalArgumentException("Please describe the symptoms.");
        }

        String answerLanguage = "ar".equalsIgnoreCase(request.getLanguage()) ? "Arabic" : "English";

        String prompt = "You are a car mechanic assistant in Saudi Arabia.\n"
                + "Car: " + request.getBrand() + " " + request.getModel() + " " + request.getYear() + "\n"
                + "Symptoms described by the owner: " + request.getSymptoms() + "\n\n"
                + "Answer in " + answerLanguage + " using this exact format only:\n\n"
                + "Problem Summary: one short sentence\n"
                + "Possible Causes:\n1. cause one\n2. cause two\n3. cause three\n"
                + "Urgency: Low, Medium or High, with one short reason\n"
                + "Recommendation: one short sentence\n\n"
                + "Do not use markdown, stars, hashtags or tables. Keep it short.";

        String result = textAiService.analyzeText(prompt, request.getLanguage());
        return result == null ? "" : result.replace("**", "").replace("#", "").trim();
    }
}
