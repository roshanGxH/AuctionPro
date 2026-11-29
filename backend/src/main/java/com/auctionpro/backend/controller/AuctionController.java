package com.auctionpro.backend.controller;

import com.auctionpro.backend.model.Auction;
import com.auctionpro.backend.model.User;
import com.auctionpro.backend.repository.AuctionRepository;
import com.auctionpro.backend.repository.BidRepository;
import com.auctionpro.backend.repository.UserRepository;
import com.auctionpro.backend.service.GeminiService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/auctions")
@RequiredArgsConstructor
public class AuctionController {

    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;

    @GetMapping
    public ResponseEntity<?> getAuctions(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "pageSize", defaultValue = "10") int pageSize,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "type", required = false) String type,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "category", required = false) String category) {
        // Clean up empty params
        String searchParam = (search == null || search.trim().isEmpty()) ? null : search.trim();
        String typeParam = (type == null || type.trim().isEmpty()) ? null : type.trim();
        String statusParam = (status == null || status.trim().isEmpty()) ? null : status.trim();
        String categoryParam = (category == null || category.trim().isEmpty()) ? null : category.trim();

        Pageable pageable = PageRequest.of(page, pageSize, Sort.by("id").descending());
        Page<Auction> auctionPage = auctionRepository.searchAuctions(
                searchParam, typeParam, statusParam, categoryParam, pageable);
        auctionPage.getContent().forEach(this::enrichAuction);

        Map<String, Object> response = new HashMap<>();
        response.put("content", auctionPage.getContent());
        response.put("totalElements", auctionPage.getTotalElements());
        response.put("totalPages", auctionPage.getTotalPages());
        response.put("currentPage", auctionPage.getNumber());
        response.put("pageSize", auctionPage.getSize());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-listings")
    public ResponseEntity<?> getMyListings() {
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        Long sellerId = null;
        if (credentials instanceof Long) {
            sellerId = (Long) credentials;
        }

        if (sellerId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthorized"));
        }

        List<Auction> listings = auctionRepository.findBySellerId(sellerId);
        listings.forEach(this::enrichAuction);
        return ResponseEntity.ok(listings);
    }

    @GetMapping("/my-bids")
    public ResponseEntity<?> getMyBids() {
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        Long bidderId = null;
        if (credentials instanceof Long) {
            bidderId = (Long) credentials;
        }

        if (bidderId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthorized"));
        }

        List<Auction> biddedAuctions = auctionRepository.findAuctionsByBidderId(bidderId);
        biddedAuctions.forEach(this::enrichAuction);
        return ResponseEntity.ok(biddedAuctions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAuctionById(@PathVariable("id") Long id) {
        Auction auction = auctionRepository.findById(id).orElse(null);
        if (auction == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Auction not found"));
        }
        enrichAuction(auction);
        return ResponseEntity.ok(auction);
    }

    @PostMapping
    public ResponseEntity<?> createAuction(@RequestBody CreateAuctionRequest request) {
        // Retrieve userId from security context credentials
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        Long sellerId = null;
        if (credentials instanceof Long) {
            sellerId = (Long) credentials;
        }

        if (sellerId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Unauthorized"));
        }

        User seller = userRepository.findById(sellerId).orElse(null);
        if (seller == null || !"ACTIVE".equals(seller.getStatus())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Your account is not active"));
        }

        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Title is required"));
        }

        if (request.getCategory() == null || request.getCategory().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Category is required"));
        }

        String normalizedType = request.getType() == null ? "" : request.getType().trim().toUpperCase();
        if (!"FORWARD".equals(normalizedType) && !"REVERSE".equals(normalizedType)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Auction type must be FORWARD or REVERSE"));
        }

        if (request.getStartPrice() == null || request.getStartPrice() <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Starting price must be greater than zero"));
        }

        LocalDateTime startTime;
        LocalDateTime endTime;
        try {
            startTime = parseIsoToLocalDateTime(request.getStartTime());
            endTime = parseIsoToLocalDateTime(request.getEndTime());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Invalid start or end date format"));
        }

        if (endTime.isBefore(startTime) || endTime.isEqual(startTime)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "End time must be after start time"));
        }

        if (endTime.isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "End time cannot be in the past"));
        }

        Auction auction = Auction.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .type(normalizedType)
                .status("ACTIVE")
                .startPrice(request.getStartPrice())
                .currentPrice(request.getStartPrice())
                .startTime(startTime)
                .endTime(endTime)
                .category(request.getCategory().trim())
                .imageUrl(request.getImageUrl())
                .sellerId(sellerId)
                .build();

        Auction savedAuction = auctionRepository.save(auction);
        enrichAuction(savedAuction);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedAuction);
    }

    private void enrichAuction(Auction auction) {
        auction.setBidCount(bidRepository.countByAuctionId(auction.getId()));
        userRepository.findById(auction.getSellerId())
                .map(User::getName)
                .ifPresent(auction::setSellerName);
    }

    private LocalDateTime parseIsoToLocalDateTime(String value) {
        if (value == null || value.isBlank()) {
            return LocalDateTime.now();
        }
        try {
            return OffsetDateTime.parse(value, DateTimeFormatter.ISO_DATE_TIME)
                    .atZoneSameInstant(ZoneId.systemDefault())
                    .toLocalDateTime();
        } catch (Exception ignored) {
            return LocalDateTime.parse(value, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        }
    }

    @PostMapping("/generate-description")
    public ResponseEntity<?> generateDescription(@RequestBody Map<String, String> request) {
        String itemName = request.get("itemName");
        if (itemName == null || itemName.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "itemName is required"));
        }
        String description = geminiService.generateDescription(itemName);
        return ResponseEntity.ok(Map.of("description", description));
    }

    @Data
    public static class CreateAuctionRequest {
        private String title;
        private String description;
        private String type;
        private Double startPrice;
        private String startTime;
        private String endTime;
        private String category;
        private String imageUrl;
    }
}
