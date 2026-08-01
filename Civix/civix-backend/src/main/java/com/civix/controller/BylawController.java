package com.civix.controller;

import com.civix.dto.response.ApiResponse;
import com.civix.service.BylawAssistantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/bylaw")
@RequiredArgsConstructor
public class BylawController {

    private final BylawAssistantService bylawAssistantService;

    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> suggestions() {
        return ResponseEntity.ok(ApiResponse.success(bylawAssistantService.suggestions()));
    }

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<Map<String, Object>>> chat(@RequestBody Map<String, Object> body) {
        String question = body.get("question") == null ? "" : body.get("question").toString();
        return ResponseEntity.ok(ApiResponse.success(bylawAssistantService.ask(question)));
    }
}
