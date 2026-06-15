package expense.tracker.controller;

import expense.tracker.entity.Category;
import expense.tracker.entity.Expense;
import expense.tracker.entity.User;
import expense.tracker.repository.CategoryRepository;
import expense.tracker.repository.ExpenseRepository;
import expense.tracker.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "*")
public class ExpenseController {

    @Autowired
    ExpenseRepository expenseRepo;

    @Autowired
    UserRepository userRepo;

    @Autowired
    CategoryRepository categoryRepo;
    
    @GetMapping("/{userId}")
    public List<Expense>getallexpenseForId(@PathVariable("userId")long id){
    	
    	List<Expense>list =  expenseRepo.findAll();
    	
    	List<Expense>returningList = new ArrayList<>();
    	
    	for(Expense e:list) {
    		if(e.getUser().getId() == id) {
    			returningList.add(e);
    		}
    	}
    	
    	return returningList;
    }
    
    // CREATE EXPENSE
    @PostMapping
    public ResponseEntity<?> create(
            @RequestBody Map<String, Object> req
    ) {
        try {

            Long userId = Long.parseLong(
                    req.get("userId").toString()
            );

            User user = userRepo
                    .findById(userId)
                    .orElseThrow();

            Long categoryId = Long.parseLong(
                    req.get("categoryId").toString()
            );

            Category cat = categoryRepo
                    .findById(categoryId)
                    .orElseThrow();

            Expense e = new Expense();

            e.setUser(user);
            e.setCategory(cat);

            e.setAmount(
                    new BigDecimal(
                            req.get("amount").toString()
                    )
            );

            e.setDescription(
                    req.get("description").toString()
            );

            e.setExpenseDate(
                    LocalDate.parse(
                            req.get("expenseDate").toString()
                    )
            );

            expenseRepo.save(e);

            return ResponseEntity.ok(e);

        } catch (Exception ex) {
            ex.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(ex.getMessage());
        }
    }
    // GET ALL EXPENSES
    @GetMapping
    public ResponseEntity<?> getAll(
            @RequestParam Long userId
    ) {

        User user = userRepo
                .findById(userId)
                .orElseThrow();

        return ResponseEntity.ok(
                expenseRepo.findByUserId(userId)
        );
    }

    // UPDATE EXPENSE
    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @PathVariable Long id,
            @RequestBody Map<String, Object> req
    ) {

        Expense e = expenseRepo.findById(id)
                .orElseThrow();

        e.setAmount(
                new BigDecimal(req.get("amount").toString())
        );

        e.setDescription(
                req.get("description").toString()
        );

        return ResponseEntity.ok(
                expenseRepo.save(e)
        );
    }

    // DELETE EXPENSE
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @PathVariable Long id
    ) {

        expenseRepo.deleteById(id);

        return ResponseEntity.ok("Deleted");
    }

    // SUMMARY API
    @GetMapping("/summary")
    public ResponseEntity<?> summary() {

        List<Expense> expenses = expenseRepo.findAll();

        Map<String, BigDecimal> summary =
                expenses.stream()
                        .collect(Collectors.groupingBy(
                                e -> e.getCategory().getName(),
                                Collectors.reducing(
                                        BigDecimal.ZERO,
                                        Expense::getAmount,
                                        BigDecimal::add
                                )
                        ));

        return ResponseEntity.ok(summary);
    }
}