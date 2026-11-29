import logging
import time

logger = logging.getLogger("aeropulse.circuit_breaker")


class CircuitBreakerOpenException(Exception):
    """Raised when an external service circuit is tripped."""

    pass


class CircuitBreaker:
    def __init__(
        self, name: str, failure_threshold: int = 5, recovery_timeout: float = 30.0
    ):
        self.name = name
        self.failure_threshold = failure_threshold
        self.recovery_timeout = recovery_timeout
        self.state = "CLOSED"  # CLOSED, OPEN, HALF_OPEN
        self.failure_count = 0
        self.last_failure_time = 0.0
        self.last_state_change = time.time()

    def record_success(self):
        if self.state in ["HALF_OPEN", "OPEN"]:
            logger.info("CircuitBreaker '%s' recovered: transitioning to CLOSED.", self.name)
        self.failure_count = 0
        self.state = "CLOSED"

    def record_failure(self, err: Exception | None = None):
        self.failure_count += 1
        self.last_failure_time = time.time()
        if self.failure_count >= self.failure_threshold:
            self.state = "OPEN"
            self.last_state_change = time.time()
            logger.warning(
                "CircuitBreaker '%s' tripped to OPEN after %d failures. Error: %s",
                self.name,
                self.failure_count,
                err,
            )

    def can_execute(self) -> bool:
        now = time.time()
        if self.state == "CLOSED":
            return True
        if self.state == "OPEN":
            if now - self.last_state_change > self.recovery_timeout:
                self.state = "HALF_OPEN"
                logger.info("CircuitBreaker '%s' entering HALF_OPEN probe state.", self.name)
                return True
            return False
        return self.state == "HALF_OPEN"


# Global circuit breakers for third-party upstreams
open_meteo_circuit = CircuitBreaker("open-meteo", failure_threshold=4, recovery_timeout=25.0)
gemini_circuit = CircuitBreaker("gemini-ai", failure_threshold=3, recovery_timeout=30.0)
