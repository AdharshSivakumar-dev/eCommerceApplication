"""Order state machine and idempotency logic."""

VALID_TRANSITIONS = {
    "created": ["confirmed", "cancelled"],
    "confirmed": ["processing", "cancelled"],
    "processing": ["shipped", "cancelled"],
    "shipped": ["delivered"],
    "delivered": [],
    "cancelled": [],
}

STATUS_ORDER = ["created", "confirmed", "processing", "shipped", "delivered"]


def validate_transition(current_status: str, new_status: str) -> bool:
    """Check if a status transition is valid according to the state machine."""
    allowed = VALID_TRANSITIONS.get(current_status, [])
    return new_status in allowed


def get_transition_error_message(current_status: str, new_status: str) -> str:
    """Generate a clear error message for invalid transitions."""
    allowed = VALID_TRANSITIONS.get(current_status, [])
    if not allowed:
        return f"Order in '{current_status}' status cannot be changed. It is a terminal state."
    return (
        f"Cannot transition from '{current_status}' to '{new_status}'. "
        f"Valid transitions from '{current_status}': {', '.join(allowed)}"
    )
