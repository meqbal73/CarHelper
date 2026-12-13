package com.carhelper.service;

import com.carhelper.dto.AuthRequest;
import com.carhelper.dto.ProfileUpdateRequest;
import com.carhelper.dto.ResetPasswordRequest;
import com.carhelper.model.User;
import com.carhelper.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Handles registration, login/logout, session tokens and account changes.
 * Passwords are never stored in plain text: they are hashed with BCrypt.
 */
@Service
public class AuthService {
    public static final int MIN_PASSWORD_LENGTH = 8;
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User register(AuthRequest request) {
        if (isBlank(request.getEmail()) || isBlank(request.getPassword())) {
            throw new IllegalArgumentException("Email and password are required.");
        }
        String email = request.getEmail().trim().toLowerCase();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        validatePassword(request.getPassword());
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists.");
        }
        String username = isBlank(request.getUsername()) ? email : request.getUsername().trim();
        User newUser = new User(username, email, passwordEncoder.encode(request.getPassword()));
        return userRepository.save(newUser);
    }

    /** Checks the credentials, then issues a fresh session token. */
    public User login(AuthRequest request) {
        if (isBlank(request.getEmail()) || isBlank(request.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }
        User foundUser = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .or(() -> userRepository.findByEmail(request.getEmail()))
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password."));

        if (!passwordMatches(foundUser, request.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password.");
        }

        foundUser.setSessionToken(UUID.randomUUID().toString());
        return userRepository.save(foundUser);
    }

    /** Invalidates the session token so it can no longer be used. */
    public void logout(Long userId, String token) {
        findAuthenticatedUser(userId, token).ifPresent(user -> {
            user.setSessionToken(null);
            userRepository.save(user);
        });
    }

    /**
     * Returns the user only if the token matches the one issued at login.
     * Used by controllers to protect private endpoints.
     */
    public Optional<User> findAuthenticatedUser(Long userId, String token) {
        if (userId == null || isBlank(token)) {
            return Optional.empty();
        }
        return userRepository.findById(userId)
                .filter(user -> token.equals(user.getSessionToken()));
    }

    public User requireAuthenticatedUser(Long userId, String token) {
        return findAuthenticatedUser(userId, token)
                .orElseThrow(() -> new UnauthorizedException("Your session has expired. Please login again."));
    }

    /**
     * Resets a forgotten password. The user must give the email AND the username
     * of the account. (A production app would email a one-time reset link instead.)
     */
    public void resetPassword(ResetPasswordRequest request) {
        if (isBlank(request.getEmail()) || isBlank(request.getUsername())) {
            throw new IllegalArgumentException("Email and username are required.");
        }
        validatePassword(request.getNewPassword());

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .filter(found -> request.getUsername().trim().equalsIgnoreCase(found.getUsername()))
                .orElseThrow(() -> new IllegalArgumentException("No account matches this email and username."));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setSessionToken(null); // log out every old session
        userRepository.save(user);
    }

    /** Updates the username and/or password of a logged-in user. */
    public User updateProfile(Long userId, String token, ProfileUpdateRequest request) {
        User user = requireAuthenticatedUser(userId, token);

        if (!isBlank(request.getUsername())) {
            String username = request.getUsername().trim();
            if (username.length() < 3) {
                throw new IllegalArgumentException("Username must be at least 3 characters.");
            }
            user.setUsername(username);
        }

        if (!isBlank(request.getNewPassword())) {
            if (isBlank(request.getCurrentPassword()) || !passwordMatches(user, request.getCurrentPassword())) {
                throw new IllegalArgumentException("Current password is incorrect.");
            }
            validatePassword(request.getNewPassword());
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        return userRepository.save(user);
    }

    /**
     * Compares a raw password with the stored one. Accounts created before hashing
     * was added still have plain-text passwords; they are upgraded to BCrypt here.
     */
    private boolean passwordMatches(User user, String rawPassword) {
        String stored = user.getPassword();
        if (stored == null) {
            return false;
        }
        if (stored.startsWith("$2a$") || stored.startsWith("$2b$") || stored.startsWith("$2y$")) {
            return passwordEncoder.matches(rawPassword, stored);
        }
        if (stored.equals(rawPassword)) {
            user.setPassword(passwordEncoder.encode(rawPassword));
            return true;
        }
        return false;
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalArgumentException("Password must be at least " + MIN_PASSWORD_LENGTH + " characters.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    /** Thrown when a request has no valid session; controllers turn it into HTTP 401. */
    public static class UnauthorizedException extends RuntimeException {
        public UnauthorizedException(String message) {
            super(message);
        }
    }
}
