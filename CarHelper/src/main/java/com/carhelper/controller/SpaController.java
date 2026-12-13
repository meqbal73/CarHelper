package com.carhelper.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * In the online version the React app is served by Spring Boot.
 * Page addresses such as /login or /profile are handled by React Router,
 * so the server answers them with index.html.
 */
@Controller
public class SpaController {

    @GetMapping("/{path:[^\\.]*}")
    public String forwardToReact() {
        return "forward:/index.html";
    }
}
