package com.auctionpro.backend.controller;

import com.auctionpro.backend.model.Auction;
import com.auctionpro.backend.model.User;
import com.auctionpro.backend.repository.AuctionRepository;
import com.auctionpro.backend.repository.UserRepository;
import com.auctionpro.backend.repository.BidRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers = userRepository.count();
        long totalAuctions = auctionRepository.count();
        long totalBids = bidRepository.count();

        // Calculate average bid amount
        double avgBid = bidRepository.findAll().stream()
                .mapToDouble(b -> b.getAmount())
                .average()
                .orElse(0.0);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("activeAuctions", totalAuctions);
        stats.put("totalBids", totalBids);
        stats.put("averageBid", Math.round(avgBid * 100.0) / 100.0);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(users);
    }

    @PostMapping("/users/{id}/toggle-status")
    public ResponseEntity<?> toggleUserStatus(@PathVariable("id") Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        // Toggle user status
        if ("ACTIVE".equals(user.getStatus())) {
            user.setStatus("SUSPENDED");
        } else {
            user.setStatus("ACTIVE");
        }

        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/auctions")
    public ResponseEntity<?> getAuctions() {
        List<Auction> auctions = auctionRepository.findAll();
        return ResponseEntity.ok(auctions);
    }

    @DeleteMapping("/auctions/{id}")
    public ResponseEntity<?> deleteAuction(@PathVariable("id") Long id) {
        Auction auction = auctionRepository.findById(id).orElse(null);
        if (auction == null) {
            return ResponseEntity.notFound().build();
        }

        // Delete auction and return success message
        auctionRepository.delete(auction);
        return ResponseEntity.ok(Map.of("message", "Auction deleted successfully"));
    }
}
