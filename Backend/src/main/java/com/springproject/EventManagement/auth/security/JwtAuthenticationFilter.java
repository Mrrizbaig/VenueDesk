
package com.springproject.EventManagement.auth.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    // Constructor injection: Spring provides both required dependencies.
    public JwtAuthenticationFilter(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService
    ) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        // 1. Read the Authorization header.
        String authHeader = request.getHeader("Authorization");

        // 2. Continue without authentication if no Bearer token is provided.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Extract the JWT from the Authorization header.
        String jwt = authHeader.substring(7).trim();

        if (jwt.isEmpty()) {
            SecurityContextHolder.clearContext();
            filterChain.doFilter(request, response);
            return;
        }

        // 4. Avoid authenticating a request that already has authentication.
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            // 5. Parse the JWT and verify its signature.
            // The returned Claims object contains the verified token information.
            Claims claims = jwtService.extractAllClaims(jwt);

            // 6. Extract the mobile number from the JWT subject.
            String mobileNumber = claims.getSubject();

            if (mobileNumber != null && !mobileNumber.isBlank()) {

                // 7. Load the latest user information and authorities from MySQL.
                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(mobileNumber);

                // 8. Validate the verified claims against the loaded user.
                if (jwtService.isTokenValid(claims, userDetails)) {

                    // 9. Create Spring Security's Authentication object.
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    // 10. Attach request-specific information.
                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    // 11. Store authentication for the current request.
                    SecurityContextHolder
                            .getContext()
                            .setAuthentication(authentication);
                }
            }

        } catch (JwtException | IllegalArgumentException e) {

            // Invalid, expired, malformed or tampered JWT.
            // Continue without authenticating the request.
            SecurityContextHolder.clearContext();

        } catch (UsernameNotFoundException e) {

            // The account associated with this token no longer exists.
            SecurityContextHolder.clearContext();
        }

        // 12. Continue the filter chain.
        // Spring Security will reject unauthenticated requests to protected endpoints.
        filterChain.doFilter(request, response);
    }
}
