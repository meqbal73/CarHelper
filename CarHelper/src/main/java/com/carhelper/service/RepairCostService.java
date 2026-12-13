package com.carhelper.service;

import com.carhelper.ai.TextAiService;
import com.carhelper.dto.RepairCostRequest;
import com.carhelper.strategy.RepairCostEstimatorContext;
import org.springframework.stereotype.Service;

@Service
public class RepairCostService {
    private final TextAiService textAiService;
    private final RepairCostEstimatorContext estimatorContext;

    public RepairCostService(TextAiService textAiService, RepairCostEstimatorContext estimatorContext) {
        this.textAiService = textAiService;
        this.estimatorContext = estimatorContext;
    }

    public String estimate(RepairCostRequest request) {
        String prompt = estimatorContext.buildPrompt(request);

        prompt = prompt + """

                Return the answer in this exact format only:

                Estimated Repair Cost: SAR X - SAR Y
                Problem Summary: one short sentence
                Possible Causes:
                1. cause one
                2. cause two
                3. cause three
                Recommendation: one short sentence

                Do not use markdown.
                Do not use stars.
                Do not use hashtags.
                Do not use tables.
                Do not write a long explanation.
                Keep the answer short and clear.
                """;

        String result = textAiService.analyzeText(prompt, request.getLanguage());
        return cleanAiResult(result);
    }

    private String cleanAiResult(String result) {
        if (result == null) {
            return "";
        }

        return result
                .replace("###", "")
                .replace("##", "")
                .replace("#", "")
                .replace("**", "")
                .replace("*", "")
                .replace("---", "")
                .replace("S A R", "SAR")
                .replace("Estimated Repair Cost:", "\nEstimated Repair Cost:")
                .replace("Problem Summary:", "\n\nProblem Summary:")
                .replace("Possible Causes:", "\n\nPossible Causes:")
                .replace("1.", "\n1.")
                .replace("2.", "\n2.")
                .replace("3.", "\n3.")
                .replace("Recommendation:", "\n\nRecommendation:")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
    }
}