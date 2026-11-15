
package com.springproject.EventManagement.auth.security;

import com.springproject.EventManagement.User.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final long expiration;

    // Load the JWT signing secret and expiration duration from application.properties.
    public JwtService(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration}") long expiration
    ) {
        this.secretKey = Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );

        // Expiration is configured in milliseconds.
        this.expiration = expiration;
    }

    // --------------------------------------------------
    // TOKEN GENERATION
    // --------------------------------------------------

    public String generateToken(User user) {

        Date now = new Date();

        Date expiryDate = new Date(
                now.getTime() + expiration
        );

        // Create a signed JWT containing the user's identity and role.
        return Jwts.builder()
                .subject(user.getMobileNumber())
                .claim("userId", user.getId())
                .claim("role", user.getRole().name())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(secretKey)
                .compact();
    }

    // --------------------------------------------------
    // TOKEN PARSING AND SIGNATURE VERIFICATION
    // --------------------------------------------------

    public Claims extractAllClaims(String token) {

        // Verify the signature and parse the JWT.
        // JJWT also rejects expired tokens during this operation.
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // --------------------------------------------------
    // CLAIM EXTRACTION
    // --------------------------------------------------

    public String extractUsername(String token) {

        return extractClaim(
                token,
                Claims::getSubject
        );
    }

    // Generic method that extracts a requested claim.
    private <T> T extractClaim(
            String token,
            Function<Claims, T> claimsResolver
    ) {

        Claims claims = extractAllClaims(token);

        return claimsResolver.apply(claims);
    }

    // --------------------------------------------------
    // TOKEN VALIDATION
    // --------------------------------------------------

    public boolean isTokenValid(
            Claims claims,
            UserDetails userDetails
    ) {

        String username = claims.getSubject();
        Date expiryDate = claims.getExpiration();

        // Confirm that the token belongs to the loaded user
        // and that its expiration time is still in the future.
        return username != null
                && username.equals(userDetails.getUsername())
                && expiryDate != null
                && expiryDate.after(new Date());
    }
}
