package com.auctionpro.backend.controller;

import com.auctionpro.backend.model.Auction;
import com.auctionpro.backend.model.Bid;
import com.auctionpro.backend.model.User;
import com.auctionpro.backend.repository.AuctionRepository;
import com.auctionpro.backend.repository.BidRepository;
import com.auctionpro.backend.repository.UserRepository;
import com.auctionpro.backend.websocket.AuctionWebSocketHandler;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/bids")
@RequiredArgsConstructor
public class BidController {

    private final BidRepository bidRepository;
    private final AuctionRepository auctionRepository;
    private final UserRepository userRepository;
    private final AuctionWebSocketHandler webSocketHandler;

    @PostMapping
    public ResponseEntity<?> placeBid(@RequestBody PlaceBidRequest request) {
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        Long bidderId = null;
        if (credentials instanceof Long) {
            bidderId = (Long) credentials;
        }

        if (bidderId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthorized"));
        }

        User bidder = userRepository.findById(bidderId).orElse(null);
        if (bidder == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "User account not found"));
        }

        if (!"ACTIVE".equals(bidder.getStatus())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Your account is " + bidder.getStatus()));
        }

        if (request.getAuctionId() == null || request.getAmount() == null || request.getAmount() <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Valid auctionId and positive bid amount are required"));
        }

        Auction auction = auctionRepository.findById(request.getAuctionId()).orElse(null);
        if (auction == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Auction not found"));
        }

        // Validate timeline
        LocalDateTime now = LocalDateTime.now();
        if (!"ACTIVE".equals(auction.getStatus()) || now.isBefore(auction.getStartTime()) || now.isAfter(auction.getEndTime())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Auction is not active or has already expired"));
        }

        // Validate seller ownership
        if (bidderId.equals(auction.getSellerId())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "You cannot place a bid on your own auction"));
        }

        double amount = request.getAmount();

        if ("FORWARD".equals(auction.getType())) {
            Optional<Bid> highestBidOpt = bidRepository.findFirstByAuctionIdOrderByAmountDesc(auction.getId());
            if (highestBidOpt.isPresent()) {
                double minRequired = highestBidOpt.get().getAmount() + 100.0;
                if (amount < minRequired) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("message", "Bid must be at least $" + minRequired + " (min increment is $100)"));
                }
            } else {
                if (amount < auction.getStartPrice()) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("message", "First bid must be at least the starting price of $" + auction.getStartPrice()));
                }
            }
        } else if ("REVERSE".equals(auction.getType())) {
            Optional<Bid> lowestBidOpt = bidRepository.findFirstByAuctionIdOrderByAmountAsc(auction.getId());
            if (lowestBidOpt.isPresent()) {
                double maxAllowed = lowestBidOpt.get().getAmount() - 100.0;
                if (amount > maxAllowed) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("message", "Bid must be at most $" + maxAllowed + " (min decrement is $100)"));
                }
            } else {
                double maxAllowed = auction.getStartPrice() - 100.0;
                if (amount > maxAllowed) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("message", "First reverse bid must be at most $" + maxAllowed + " ($100 below starting price)"));
                }
            }
        }

        // Persist Bid
        Bid bid = Bid.builder()
                .auctionId(auction.getId())
                .bidderId(bidderId)
                .amount(amount)
                .bidderName(bidder.getName())
                .build();

        Bid savedBid = bidRepository.save(bid);

        // Update Auction Price
        auction.setCurrentPrice(amount);
        auctionRepository.save(auction);

        // Broadcast to WebSocket clients
        webSocketHandler.broadcastBid(auction.getId(), savedBid);

        // Find all other unique bidders and send them outbid notifications
        try {
            List<Bid> existingBids = bidRepository.findByAuctionIdOrderByAmountDesc(auction.getId());
            java.util.Set<Long> otherBidderIds = new java.util.HashSet<>();
            for (Bid existingBid : existingBids) {
                if (!existingBid.getBidderId().equals(bidderId)) {
                    otherBidderIds.add(existingBid.getBidderId());
                }
            }

            for (Long otherBidderId : otherBidderIds) {
                userRepository.findById(otherBidderId).ifPresent(otherBidder -> {
                    String title = "You've been outbid!";
                    String body = String.format("A new bid of $%s has been placed on '%s'.", 
                            amount, auction.getTitle());
                    webSocketHandler.broadcastNotification(
                            otherBidder.getEmail(), 
                            title, 
                            body, 
                            auction.getId());
                });
            }
        } catch (Exception e) {
            System.err.println("Failed to dispatch outbid notifications: " + e.getMessage());
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(savedBid);
    }

    @GetMapping("/auction/{auctionId}")
    public ResponseEntity<?> getBidHistory(@PathVariable("auctionId") Long auctionId) {
        List<Bid> bids = bidRepository.findByAuctionIdOrderByTimestampDesc(auctionId);
        return ResponseEntity.ok(bids);
    }

    @Data
    public static class PlaceBidRequest {
        private Long auctionId;
        private Double amount;
    }
}
