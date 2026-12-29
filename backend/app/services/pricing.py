PLATFORM_FEE_PERCENT = 10


def booking_amount_paise(hourly_rate_paise: int, duration_minutes: int) -> int:
    return hourly_rate_paise * duration_minutes // 60


def platform_fee_paise(amount_paise: int) -> int:
    return amount_paise * PLATFORM_FEE_PERCENT // 100
