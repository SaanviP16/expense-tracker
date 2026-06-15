package expense.tracker.controller;

import expense.tracker.entity.User;
import expense.tracker.repository.UserRepository;
import expense.tracker.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    UserRepository userRepo;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtil jwtUtil;

    @Autowired
    AuthenticationManager authManager;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> req) {
        if (userRepo.findByUsername(req.get("username")).isPresent())
            return ResponseEntity.badRequest().body("Username already exists");

        User user = new User();
        user.setUsername(req.get("username"));
        user.setEmail(req.get("email"));
        user.setPasswordHash(encoder.encode(req.get("password")));
        userRepo.save(user);
        return ResponseEntity.ok("Registered successfully!");
    }

   
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> req) {

        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                req.get("username"),
                req.get("password")
            )
        );

        User user = userRepo
                .findByUsername(req.get("username"))
                .orElseThrow();

        String token = jwtUtil.generateToken(req.get("username"));

        return ResponseEntity.ok(
            Map.of(
                "token", token,
                "userId", user.getId()
            )
        );
    }
}