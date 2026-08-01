package com.civix.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BylawAssistantService {

    private final RestTemplate restTemplate;

    @Value("${civix.ai.service.url}")
    private String aiServiceUrl;

    public Map<String, Object> ask(String question) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("question", question);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

        try {
            @SuppressWarnings("unchecked")
            ResponseEntity<Map<String, Object>> response = (ResponseEntity<Map<String, Object>>)
                    (ResponseEntity<?>) restTemplate.postForEntity(aiServiceUrl + "/bylaw/chat", entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return response.getBody();
            }
            log.warn("Bylaw AI service returned non-success status: {}", response.getStatusCode());
        } catch (Exception e) {
            log.error("Failed to reach bylaw AI service at {}", aiServiceUrl, e);
        }
        return new HashMap<>();
    }

    public Map<String, Object> suggestions() {
        @SuppressWarnings("unchecked")
        ResponseEntity<Map<String, Object>> response = (ResponseEntity<Map<String, Object>>)
                (ResponseEntity<?>) restTemplate.getForEntity(aiServiceUrl + "/bylaw/suggestions", Map.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            return response.getBody();
        }
        return new HashMap<>();
    }
}
