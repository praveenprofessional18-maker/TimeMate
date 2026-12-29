from app.services.pricing import booking_amount_paise, platform_fee_paise


def test_amount_is_prorated_by_duration() -> None:
    assert booking_amount_paise(240_000, 90) == 360_000


def test_platform_fee_is_ten_percent_rounded_down() -> None:
    assert platform_fee_paise(999) == 99
