package com.carhelper.controller;

/** Reads the token out of an "Authorization: Bearer <token>" header. */
final class TokenUtil {
    private TokenUtil() {
    }

    static String extract(String authorizationHeader) {
        if (authorizationHeader == null) {
            return null;
        }
        String value = authorizationHeader.trim();
        if (value.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return value.substring(7).trim();
        }
        return value;
    }
}
