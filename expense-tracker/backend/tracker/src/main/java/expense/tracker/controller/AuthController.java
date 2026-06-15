package expense.tracker.controller;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import expense.tracker.entity.User;
import expense.tracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin("*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

   @PostMapping("/register")
public User register(@RequestBody User user) {

    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    user.setPassword(encoder.encode(user.getPassword()));

    return userRepository.save(user);
}
@PostMapping("/login")
public User login(@RequestBody User user) {

    User existingUser = userRepository.findByUsername(user.getUsername());

    if (existingUser == null) {
        System.out.println("User not found");
        throw new RuntimeException("User not found");
    }

    System.out.println("Entered password = " + user.getPassword());
    System.out.println("DB password = " + existingUser.getPassword());

    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    boolean match = encoder.matches(
            user.getPassword(),
            existingUser.getPassword());

    System.out.println("Password match = " + match);

    if (match) {
        return existingUser;
    }

    throw new RuntimeException("Invalid password");
}