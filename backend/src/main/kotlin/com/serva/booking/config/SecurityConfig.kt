package com.serva.booking.config

import com.serva.booking.auth.JwtAuthFilter
import com.serva.booking.auth.JwtService
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpStatus
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.HttpStatusEntryPoint
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter

@Configuration
class SecurityConfig(private val jwtService: JwtService) {

    @Bean
    fun passwordEncoder(): PasswordEncoder = BCryptPasswordEncoder()

    @Bean
    fun filterChain(http: HttpSecurity): SecurityFilterChain {
        http
            .csrf { it.disable() }   // not needed: we use tokens, not cookies
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .exceptionHandling { it.authenticationEntryPoint(HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)) }
            .authorizeHttpRequests {
                it.requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
                    .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/contact-messages").permitAll()
                    .requestMatchers("/error", "/api/pricing").permitAll()
                    // Public matchmaking: anyone can browse published matches
                    .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/matches", "/api/matches/{id}").permitAll()
                    // Courts list is needed by the availability/booking page
                    .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/courts").permitAll()
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    // Everything under /api needs a login...
                    .requestMatchers("/api/**").authenticated()
                    // ...everything else (index.html, assets, frontend routes) is public
                    .anyRequest().permitAll()
            }
            .addFilterBefore(JwtAuthFilter(jwtService), UsernamePasswordAuthenticationFilter::class.java)
        return http.build()
    }
}