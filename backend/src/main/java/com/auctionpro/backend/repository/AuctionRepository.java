package com.auctionpro.backend.repository;

import com.auctionpro.backend.model.Auction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AuctionRepository extends JpaRepository<Auction, Long> {

    @Query("SELECT a FROM Auction a WHERE " +
           "(:search IS NULL OR LOWER(a.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.description) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:type IS NULL OR a.type = :type) AND " +
           "(:status IS NULL OR a.status = :status) AND " +
           "(:category IS NULL OR LOWER(a.category) = LOWER(:category))")
    Page<Auction> searchAuctions(
            @Param("search") String search,
            @Param("type") String type,
            @Param("status") String status,
            @Param("category") String category,
            Pageable pageable);

    List<Auction> findByStatus(String status);
    List<Auction> findBySellerId(Long sellerId);

    @Query("SELECT DISTINCT a FROM Auction a, Bid b WHERE b.auctionId = a.id AND b.bidderId = :bidderId")
    List<Auction> findAuctionsByBidderId(@Param("bidderId") Long bidderId);
}
