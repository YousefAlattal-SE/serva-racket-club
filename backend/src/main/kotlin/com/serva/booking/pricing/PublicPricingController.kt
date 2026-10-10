package com.serva.booking.pricing

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.RowMapper
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.math.BigDecimal

data class PublicPriceResponse(val sport: String, val peakPrice: BigDecimal, val offPeakPrice: BigDecimal)

/** Read-only public prices used by the marketing pages. Edits remain admin-only. */
@RestController
@RequestMapping("/api/pricing")
class PublicPricingController(private val jdbc: JdbcTemplate) {
    @GetMapping
    fun list(): List<PublicPriceResponse> = jdbc.query(
        "SELECT sport::text AS sport, peak_price, off_peak_price FROM pricing ORDER BY sport",
        RowMapper<PublicPriceResponse> { rs, _ ->
            PublicPriceResponse(rs.getString("sport"), rs.getBigDecimal("peak_price"), rs.getBigDecimal("off_peak_price"))
        },
    )
}
