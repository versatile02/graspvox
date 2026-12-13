package com.graspvox.api.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.graspvox.api.config.AppProperties;
import com.graspvox.api.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoogleTokenVerifierService {

    private final AppProperties appProperties;

    public GoogleTokenVerifierService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    public GoogleUserInfo verify(String rawIdToken) {
        String clientId = appProperties.getGoogle().getClientId();
        if (clientId == null || clientId.isBlank() || clientId.contains("your_google_client_id")) {
            throw new ApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Google Sign-In is not configured on this server (missing GOOGLE_CLIENT_ID)."
            );
        }

        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(),
                    GsonFactory.getDefaultInstance()
            )
                    .setAudience(List.of(clientId.trim()))
                    .build();

            GoogleIdToken idToken = verifier.verify(rawIdToken);
            if (idToken == null) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid or expired Google ID token.");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();
            Boolean verified = payload.getEmailVerified();
            if (verified != null && !verified) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Google account email is not verified.");
            }

            String email = payload.getEmail();
            String name = (String) payload.get("name");
            String picture = (String) payload.get("picture");

            if (email == null || email.isBlank()) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Google token missing email address.");
            }

            return new GoogleUserInfo(
                    email.trim().toLowerCase(),
                    name != null && !name.isBlank() ? name.trim() : email.split("@")[0],
                    picture
            );
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Could not verify Google Sign-In token.");
        }
    }

    public record GoogleUserInfo(String email, String name, String avatarUrl) {}
}
