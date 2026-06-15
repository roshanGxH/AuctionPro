package com.auctionpro.backend.service;

import com.auctionpro.backend.model.Auction;
import com.auctionpro.backend.model.Bid;
import com.auctionpro.backend.repository.AuctionRepository;
import com.auctionpro.backend.repository.BidRepository;
import com.auctionpro.backend.websocket.AuctionWebSocketHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Component
@EnableScheduling
@RequiredArgsConstructor
public class AuctionScheduler {

    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final AuctionWebSocketHandler webSocketHandler;

    @Scheduled(fixedRate = 10000) // Runs every 10 seconds
    public void checkExpiredAuctions() {
        List<Auction> activeAuctions = auctionRepository.findByStatus("ACTIVE");
        LocalDateTime now = LocalDateTime.now();

        for (Auction auction : activeAuctions) {
            if (now.isAfter(auction.getEndTime())) {
                closeAuction(auction);
            }
        }
    }

    private void closeAuction(Auction auction) {
        auction.setStatus("ENDED");

        Bid winningBid = null;
        if ("FORWARD".equals(auction.getType())) {
            Optional<Bid> highestBid = bidRepository.findFirstByAuctionIdOrderByAmountDesc(auction.getId());
            if (highestBid.isPresent()) {
                winningBid = highestBid.get();
                auction.setWinnerBidId(winningBid.getId());
            }
        } else if ("REVERSE".equals(auction.getType())) {
            Optional<Bid> lowestBid = bidRepository.findFirstByAuctionIdOrderByAmountAsc(auction.getId());
            if (lowestBid.isPresent()) {
                winningBid = lowestBid.get();
                auction.setWinnerBidId(winningBid.getId());
            }
        }

        auctionRepository.save(auction);
        webSocketHandler.broadcastAuctionEnded(auction.getId(), winningBid);
    }
}
