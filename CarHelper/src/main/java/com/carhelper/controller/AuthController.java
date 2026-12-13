package com.carhelper.controller;

import com.carhelper.dto.AuthRequest;
import com.carhelper.dto.ResetPasswordRequest;
import com.carhelper.model.User;
import com.carhelper.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/** Public authentication endpoints: register, login, logout and password reset. */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        try {
            User savedUser = authService.register(request);
            return ResponseEntity.ok(userResponse(savedUser, "Registration successful"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    /** Returns the user and a session token that the frontend keeps for later requests. */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        try {
            User loggedUser = authService.login(request);
            Map<String, Object> body = userResponse(loggedUser, "Login successful");
            body.put("token", loggedUser.getSessionToken());
            return ResponseEntity.ok(body);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    @PostMapping("/logout/{userId}")
    public ResponseEntity<?> logout(@PathVariable Long userId,
                                    @RequestHeader(value = "Authorization", required = false) String authorization) {
        authService.logout(userId, TokenUtil.extract(authorization));
        return ResponseEntity.ok(error("Logged out"));
    }

    @PutMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            authService.resetPassword(request);
            return ResponseEntity.ok(error("Password reset successful. Please login."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(error(e.getMessage()));
        }
    }

    static Map<String, Object> userResponse(User user, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", message);
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        return response;
    }

    static Map<String, String> error(String message) {
        Map<String, String> response = new HashMap<>();
        response.put("message", message);
        return response;
    }
}
