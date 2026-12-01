import hmac
import os

from fastapi import Header, HTTPException


def require_internal_key(x_internal_key: str | None = Header(default=None)) -> None:
    """Only the Express server knows this key. Compared in constant time."""
    expected = os.environ.get("ML_INTERNAL_KEY", "")
    if (
        not expected
        or not x_internal_key
        or not hmac.compare_digest(x_internal_key.encode(), expected.encode())
    ):
        raise HTTPException(status_code=401, detail="Invalid internal key")
