package com.serva.booking.matchmaking

import com.serva.booking.booking.BookingRepository
import com.serva.booking.court.Court
import com.serva.booking.court.CourtRepository
import com.serva.booking.court.Sport
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertThrows
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.mockito.ArgumentMatchers.any
import org.mockito.ArgumentMatchers.eq
import org.mockito.Mockito.mock
import org.mockito.Mockito.`when`
import org.springframework.jdbc.core.JdbcTemplate
import java.math.BigDecimal
import java.time.Instant
import java.time.ZoneOffset
import java.util.Optional

class MatchServiceTest {

    private lateinit var matchRepository: MatchRepository
    private lateinit var reservationRepository: MatchReservationRepository
    private lateinit var waitlistRepository: MatchWaitlistRepository
    private lateinit var courtRepository: CourtRepository
    private lateinit var bookingRepository: BookingRepository
    private lateinit var jdbcTemplate: JdbcTemplate
    private lateinit var matchService: MatchService

    private val courtId = 1L
    private val matchId = 100L
    private val userId = 99L
    private val testCourt = Court(courtId, "Test Court", Sport.padel, true)

    private val later = Instant.now().plusSeconds(48 * 3600)
    private val end = later.plusSeconds(2 * 3600)

    @BeforeEach
    fun setUp() {
        matchRepository = mock(MatchRepository::class.java)
        reservationRepository = mock(MatchReservationRepository::class.java)
        waitlistRepository = mock(MatchWaitlistRepository::class.java)
        courtRepository = mock(CourtRepository::class.java)
        bookingRepository = mock(BookingRepository::class.java)
        jdbcTemplate = mock(JdbcTemplate::class.java)

        matchService = MatchService(
            matchRepository,
            reservationRepository,
            waitlistRepository,
            courtRepository,
            bookingRepository,
            jdbcTemplate
        )

        `when`(courtRepository.findById(courtId)).thenReturn(Optional.of(testCourt))
    }

    private fun mockMatch(
        status: MatchStatus = MatchStatus.published,
        startsAt: Instant = later
    ): Match {
        return Match(
            id = matchId,
            courtId = courtId,
            startsAt = startsAt,
            endsAt = startsAt.plusSeconds(7200),
            maxPlayers = 4,
            pricePerPlayer = BigDecimal("10.00"),
            skillLevel = SkillLevel.open,
            status = status
        )
    }

    @Test
    fun `admin creates valid match`() {
        val req = CreateMatchRequest(Sport.padel, courtId, later.atOffset(ZoneOffset.UTC), end.atOffset(ZoneOffset.UTC), 4, BigDecimal("10.00"), SkillLevel.open, null)
        `when`(matchRepository.saveAndFlush(any(Match::class.java))).thenAnswer { it.arguments[0] }
        val res = matchService.createMatch(1L, req)
        assertEquals(courtId, res.courtId)
        assertEquals(MatchStatus.published.name, res.status)
    }


    @Test
    fun `admin can explicitly save match as draft`() {
        val req = CreateMatchRequest(
            Sport.padel,
            courtId,
            later.atOffset(ZoneOffset.UTC),
            end.atOffset(ZoneOffset.UTC),
            4,
            BigDecimal("10.00"),
            SkillLevel.open,
            null,
            MatchStatus.draft,
        )
        `when`(matchRepository.saveAndFlush(any(Match::class.java))).thenAnswer { it.arguments[0] }

        val res = matchService.createMatch(1L, req)

        assertEquals(MatchStatus.draft.name, res.status)
    }

    @Test
    fun `published match is not created when its court slot conflicts with a booking`() {
        `when`(bookingRepository.countOverlapping(eq(courtId), any(Instant::class.java), any(Instant::class.java), any())).thenReturn(1L)
        val req = CreateMatchRequest(
            Sport.padel,
            courtId,
            later.atOffset(ZoneOffset.UTC),
            end.atOffset(ZoneOffset.UTC),
            4,
            BigDecimal("10.00"),
            SkillLevel.open,
            null,
        )

        assertThrows(com.serva.booking.BookingRuleException::class.java) {
            matchService.createMatch(1L, req)
        }
    }

    @Test
    fun `admin cannot create match in the past`() {
        val past = Instant.now().minusSeconds(3600).atOffset(ZoneOffset.UTC)
        val req = CreateMatchRequest(Sport.padel, courtId, past, past.plusSeconds(3600), 4, BigDecimal("10.00"), SkillLevel.open, null)
        assertThrows(com.serva.booking.BookingRuleException::class.java) { matchService.createMatch(1L, req) }
    }

    @Test
    fun `court conflict with existing booking blocks publish`() {
        val m = mockMatch(status = MatchStatus.draft)
        `when`(matchRepository.findById(matchId)).thenReturn(Optional.of(m))
        `when`(bookingRepository.countOverlapping(eq(courtId), any(Instant::class.java), any(Instant::class.java), any())).thenReturn(1L)

        assertThrows(com.serva.booking.BookingRuleException::class.java) {
            matchService.publishMatch(matchId)
        }
    }

    @Test
    fun `member reserves available spot`() {
        val m = mockMatch(status = MatchStatus.published)
        `when`(matchRepository.findByIdForUpdate(matchId)).thenReturn(m)
        `when`(reservationRepository.countConfirmedByMatchId(matchId, MatchReservationStatus.confirmed)).thenReturn(3L)
        `when`(reservationRepository.findByMatchIdAndUserId(matchId, userId)).thenReturn(null)
        `when`(reservationRepository.saveAndFlush(any(MatchReservation::class.java))).thenAnswer { it.arguments[0] }

        val res = matchService.joinMatch(userId, matchId)
        assertEquals(MatchReservationStatus.confirmed.name, res.status)
        assertEquals(MatchPaymentStatus.unpaid.name, res.paymentStatus)
    }

    @Test
    fun `full match allows waitlist join`() {
        val m = mockMatch(status = MatchStatus.published)
        `when`(matchRepository.findById(matchId)).thenReturn(Optional.of(m))
        `when`(reservationRepository.countConfirmedByMatchId(matchId, MatchReservationStatus.confirmed)).thenReturn(4L) // full
        `when`(waitlistRepository.findByMatchIdAndUserId(matchId, userId)).thenReturn(null)
        `when`(waitlistRepository.findFirstWaiting(matchId, WaitlistStatus.waiting)).thenReturn(emptyList())
        `when`(waitlistRepository.saveAndFlush(any(MatchWaitlistEntry::class.java))).thenAnswer { it.arguments[0] }

        val res = matchService.joinWaitlist(userId, matchId)
        assertEquals(WaitlistStatus.waiting.name, res.status)
    }

    @Test
    fun `valid cancellation releases capacity`() {
        val res = MatchReservation(id = 1L, matchId = matchId, userId = userId, status = MatchReservationStatus.confirmed, priceSnapshot = BigDecimal.TEN)
        `when`(reservationRepository.findById(1L)).thenReturn(Optional.of(res))
        val m = mockMatch(startsAt = Instant.now().plusSeconds(24 * 3600))
        `when`(matchRepository.findById(matchId)).thenReturn(Optional.of(m))

        matchService.cancelReservation(userId, 1L)
        assertEquals(MatchReservationStatus.cancelled, res.status)
    }

    @Test
    fun `cancellation rejected under 12h`() {
        val res = MatchReservation(id = 1L, matchId = matchId, userId = userId, status = MatchReservationStatus.confirmed, priceSnapshot = BigDecimal.TEN)
        `when`(reservationRepository.findById(1L)).thenReturn(Optional.of(res))
        val m = mockMatch(startsAt = Instant.now().plusSeconds(10 * 3600)) // < 12h
        `when`(matchRepository.findById(matchId)).thenReturn(Optional.of(m))

        assertThrows(CancellationTooLateException::class.java) {
            matchService.cancelReservation(userId, 1L)
        }
    }

    @Test
    fun `cannot join cancelled match`() {
        val m = mockMatch(status = MatchStatus.cancelled)
        `when`(matchRepository.findByIdForUpdate(matchId)).thenReturn(m)

        assertThrows(com.serva.booking.BookingRuleException::class.java) {
            matchService.joinMatch(userId, matchId)
        }
    }
}
