package com.graspvox.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GraspvoxApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void seedsPathsAndSkillsForGuestPreview() throws Exception {
        mockMvc.perform(get("/api/skills"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths", hasSize(5)))
                .andExpect(jsonPath("$.skills", hasSize(19)))
                .andExpect(jsonPath("$.skills[?(@.slug=='core-java')].topics[*]", hasSize(18)));
    }

    @Test
    void protectsProgressEndpointsWithoutJwt() throws Exception {
        mockMvc.perform(get("/api/progress/dashboard"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void registersUserLogsInAndTracksProgress() throws Exception {
        String registerBody = """
                {"name":"Arham Tester","email":"arham.test@graspvox.dev","password":"password123"}
                """;

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", not(blankString())))
                .andExpect(jsonPath("$.user.email").value("arham.test@graspvox.dev"))
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regRes.getResponse().getContentAsString());
        String jwt = regJson.get("token").asText();

        mockMvc.perform(post("/api/progress/topic")
                        .header("Authorization", "Bearer " + jwt)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"skillSlug":"core-java","topicId":"java-jvm-jre-jdk","mastered":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mastered").value(true))
                .andExpect(jsonPath("$.currentStreak").value(1));

        mockMvc.perform(get("/api/progress/dashboard")
                        .header("Authorization", "Bearer " + jwt))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.masteredTopicsCount").value(1));
    }
}
