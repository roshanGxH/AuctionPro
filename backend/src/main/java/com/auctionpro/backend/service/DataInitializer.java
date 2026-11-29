package com.auctionpro.backend.service;

import com.auctionpro.backend.model.Auction;
import com.auctionpro.backend.model.User;
import com.auctionpro.backend.model.Bid;
import com.auctionpro.backend.repository.AuctionRepository;
import com.auctionpro.backend.repository.UserRepository;
import com.auctionpro.backend.repository.BidRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            // Seed regular user
            User regularUser = User.builder()
                    .email("demo@auctionpro.com")
                    .name("Demo User")
                    .password(passwordEncoder.encode("Demo123!"))
                    .role("USER")
                    .status("ACTIVE")
                    .build();
            userRepository.save(regularUser);

            // Seed admin user
            User adminUser = User.builder()
                    .email("admin@auctionpro.com")
                    .name("Admin User")
                    .password(passwordEncoder.encode("Admin123!"))
                    .role("ADMIN")
                    .status("ACTIVE")
                    .build();
            userRepository.save(adminUser);
        }

        if (auctionRepository.count() == 0) {
            // Get a seller ID
            Long sellerId = userRepository.findByEmail("admin@auctionpro.com")
                    .map(User::getId)
                    .orElse(2L);

            // Seed Electronics
            auctionRepository.save(Auction.builder()
                    .title("Apple MacBook Pro 14\" M2 Pro")
                    .description("Apple MacBook Pro 14-inch with M2 Pro chip, 16GB RAM, 512GB SSD. Space Gray. Brand new, factory sealed.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(1200.0)
                    .currentPrice(1350.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(12))
                    .category("Electronics")
                    .imageUrl("https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            auctionRepository.save(Auction.builder()
                    .title("Sony WH-1000XM5 Headphones")
                    .description("Industry leading noise canceling headphones. Silver color. Excellent condition, includes original box and accessories.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(200.0)
                    .currentPrice(220.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(8))
                    .category("Electronics")
                    .imageUrl("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            auctionRepository.save(Auction.builder()
                    .title("iPad Pro 12.9\" 256GB Wi-Fi")
                    .description("Latest model Apple iPad Pro 12.9-inch with M2 chip, 256GB storage, Wi-Fi only. Space Gray. Open box, perfect condition.")
                    .type("REVERSE")
                    .status("ACTIVE")
                    .startPrice(999.0)
                    .currentPrice(950.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(5))
                    .category("Electronics")
                    .imageUrl("https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            // Seed Fashion
            auctionRepository.save(Auction.builder()
                    .title("Vintage Leather Bomber Jacket")
                    .description("Authentic Italian leather bomber jacket in distressed brown. Size L. Rare find in beautiful condition.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(150.0)
                    .currentPrice(175.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(24))
                    .category("Fashion")
                    .imageUrl("https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=600&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            auctionRepository.save(Auction.builder()
                    .title("Ray-Ban Wayfarer Classic Sunglasses")
                    .description("Original Classic Wayfarer sunglasses with black frames and green G-15 lenses. Used but no scratches.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(50.0)
                    .currentPrice(65.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(10))
                    .category("Fashion")
                    .imageUrl("https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            // Seed Watches
            auctionRepository.save(Auction.builder()
                    .title("Vintage Rolex Submariner (1988)")
                    .description("Rolex Submariner reference 5513 from 1988. Stainless steel, automatic movement. Serviced recently, runs perfectly.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(5000.0)
                    .currentPrice(5400.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(48))
                    .category("Watches")
                    .imageUrl("https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            auctionRepository.save(Auction.builder()
                    .title("Seiko Alpinist SARB017")
                    .description("Discontinued classic Seiko Alpinist with green dial and gold markers. Automatic 6R15 movement. Excellent condition.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(400.0)
                    .currentPrice(480.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(18))
                    .category("Watches")
                    .imageUrl("https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            // Seed Photography
            auctionRepository.save(Auction.builder()
                    .title("Canon EOS R5 Mirrorless Camera")
                    .description("Canon EOS R5 full-frame mirrorless camera body. 45MP resolution, 8K video. Pristine condition with less than 5000 shutter count.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(2200.0)
                    .currentPrice(2450.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(15))
                    .category("Photography")
                    .imageUrl("https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            auctionRepository.save(Auction.builder()
                    .title("DJI Mavic 3 Pro Cine Drone")
                    .description("DJI Mavic 3 Pro Cine Premium Combo. Triple camera system, ProRes support. Includes RC Pro and Fly More accessories. Never crashed.")
                    .type("REVERSE")
                    .status("ACTIVE")
                    .startPrice(3000.0)
                    .currentPrice(2850.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(6))
                    .category("Photography")
                    .imageUrl("https://images.unsplash.com/photo-1508614589041-895b88991e3e?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            // Seed Gaming
            auctionRepository.save(Auction.builder()
                    .title("PlayStation 5 Console (Disc Edition)")
                    .description("Sony PS5 Disc Edition console. Includes 1 DualSense controller, power cable, HDMI, and stand. Factory reset, works perfectly.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(300.0)
                    .currentPrice(350.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(12))
                    .category("Gaming")
                    .imageUrl("https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());

            auctionRepository.save(Auction.builder()
                    .title("Custom Mechanical Keyboard (Lubed)")
                    .description("65% custom mechanical keyboard. Gateron Oil King linear switches (lubed), aluminum case, brass plate, and GMK keycaps.")
                    .type("FORWARD")
                    .status("ACTIVE")
                    .startPrice(180.0)
                    .currentPrice(210.0)
                    .startTime(LocalDateTime.now())
                    .endTime(LocalDateTime.now().plusHours(4))
                    .category("Gaming")
                    .imageUrl("https://images.unsplash.com/photo-1595225476474-87563907a212?w=600&h=400&fit=crop")
                    .sellerId(sellerId)
                    .build());
        }

        if (bidRepository.count() == 0) {
            User demoUser = userRepository.findByEmail("demo@auctionpro.com").orElse(null);
            if (demoUser != null) {
                Long bidderId = demoUser.getId();
                String bidderName = demoUser.getName();
                java.util.List<Auction> auctions = auctionRepository.findAll();
                for (Auction auction : auctions) {
                    double start = auction.getStartPrice();
                    double current = auction.getCurrentPrice();
                    if ("FORWARD".equals(auction.getType())) {
                        double step1 = start + (current - start) * 0.3;
                        double step2 = start + (current - start) * 0.6;
                        double step3 = current;
                        
                        bidRepository.save(Bid.builder()
                                .auctionId(auction.getId())
                                .bidderId(bidderId)
                                .amount(step1)
                                .timestamp(LocalDateTime.now().minusHours(3))
                                .bidderName(bidderName)
                                .build());
                                
                        bidRepository.save(Bid.builder()
                                .auctionId(auction.getId())
                                .bidderId(bidderId)
                                .amount(step2)
                                .timestamp(LocalDateTime.now().minusHours(2))
                                .bidderName(bidderName)
                                .build());
                                
                        bidRepository.save(Bid.builder()
                                .auctionId(auction.getId())
                                .bidderId(bidderId)
                                .amount(step3)
                                .timestamp(LocalDateTime.now().minusHours(1))
                                .bidderName(bidderName)
                                .build());
                    } else {
                        double step1 = start - (start - current) * 0.3;
                        double step2 = start - (start - current) * 0.6;
                        double step3 = current;
                        
                        bidRepository.save(Bid.builder()
                                .auctionId(auction.getId())
                                .bidderId(bidderId)
                                .amount(step1)
                                .timestamp(LocalDateTime.now().minusHours(3))
                                .bidderName(bidderName)
                                .build());
                                
                        bidRepository.save(Bid.builder()
                                .auctionId(auction.getId())
                                .bidderId(bidderId)
                                .amount(step2)
                                .timestamp(LocalDateTime.now().minusHours(2))
                                .bidderName(bidderName)
                                .build());
                                
                        bidRepository.save(Bid.builder()
                                .auctionId(auction.getId())
                                .bidderId(bidderId)
                                .amount(step3)
                                .timestamp(LocalDateTime.now().minusHours(1))
                                .bidderName(bidderName)
                                .build());
                    }
                }
            }
        }
    }
}
