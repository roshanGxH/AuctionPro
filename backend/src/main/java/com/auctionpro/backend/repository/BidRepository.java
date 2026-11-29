package com.auctionpro.backend.repository;

import com.auctionpro.backend.model.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByAuctionIdOrderByAmountDesc(Long auctionId);
    List<Bid> findByAuctionIdOrderByTimestampDesc(Long auctionId);
    Optional<Bid> findFirstByAuctionIdOrderByAmountDesc(Long auctionId);
    Optional<Bid> findFirstByAuctionIdOrderByAmountAsc(Long auctionId);
    long countByAuctionId(Long auctionId);
    List<Bid> findByBidderId(Long bidderId);
}
