import hashlib
import hmac
import secrets

N, R, P = 2**14, 8, 5


def _derive(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, n=N, r=R, p=P, maxmem=64 * 1024 * 1024)


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}${_derive(password, salt).hex()}"


def verify_password(password: str, stored: str) -> bool:
    parts = stored.split("$")
    if len(parts) != 2:
        return False
    try:
        salt, digest = (bytes.fromhex(part) for part in parts)
    except ValueError:
        return False
    if len(salt) != 16 or len(digest) != 64:
        return False
    return hmac.compare_digest(_derive(password, salt), digest)
