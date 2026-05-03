package retours_backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestController {

    private final PasswordEncoder passwordEncoder;

    @GetMapping("/hash/{password}")
    public String hashPassword(@PathVariable String password) {
        return passwordEncoder.encode(password);
    }

    @GetMapping("/verify")
    public boolean verifyPassword(@RequestParam String raw, @RequestParam String hash) {
        return passwordEncoder.matches(raw, hash);
    }
}
