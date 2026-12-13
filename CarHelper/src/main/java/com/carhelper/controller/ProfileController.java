package com.carhelper.controller;

import com.carhelper.dto.ProfileUpdateRequest;
import com.carhelper.model.User;
import com.carhelper.service.AuthService;
import com.carhelper.service.HistoryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Private profile endpoints. Every request must carry the session token of the
 * same user, otherwise the server answers 401 Unauthorized.
 */
@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
public class ProfileController {
    private final HistoryService historyService;
    private final AuthService authService;

    public ProfileController(HistoryService historyService, AuthService authService) {
        this.historyService = historyService;
        this.authService = authService;
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<?> getHistory(@PathVariable Long userId,
                                        @RequestHeader(value = "Authorization", required = false) String authorization) {
        try {
            authService.requireAuthenticatedUser(userId, TokenUtil.extract(authorization));
            return ResponseEntity.ok(historyService.getHistoryByUserId(userId));
        } catch (AuthService.UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(AuthController.error(e.getMessage()));
        }
    }

    /** Deletes the selected history items (send all ids to delete everything). */
    @DeleteMapping("/history/{userId}")
    public ResponseEntity<?> deleteHistory(@PathVariable Long userId,
                                           @RequestHeader(value = "Authorization", required = false) String authorization,
                                           @RequestBody List<Long> ids) {
        try {
            authService.requireAuthenticatedUser(userId, TokenUtil.extract(authorization));
            int deleted = historyService.deleteHistory(userId, ids);
            return ResponseEntity.ok(Map.of("deleted", deleted));
        } catch (AuthService.UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(AuthController.error(e.getMessage()));
        }
    }

    @PutMapping("/{userId}")
    public ResponseEntity<?> updateProfile(@PathVariable Long userId,
                                           @RequestHeader(value = "Authorization", required = false) String authorization,
                                           @RequestBody ProfileUpdateRequest request) {
        try {
            User user = authService.updateProfile(userId, TokenUtil.extract(authorization), request);
            return ResponseEntity.ok(AuthController.userResponse(user, "Profile updated"));
        } catch (AuthService.UnauthorizedException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(AuthController.error(e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(AuthController.error(e.getMessage()));
        }
    }
}
