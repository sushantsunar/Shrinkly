from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime


class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., max_length=255)
    password: str = Field(..., min_length=6)

    @validator("email")
    def validate_email(cls, v):
        if "@" not in v:
            raise ValueError("Invalid email format")
        return v

    class Config:
        alias_generator = lambda s: "".join(
            w.capitalize() if i else w for i, w in enumerate(s.split("_"))
        )
        populate_by_name = True


class UserResponse(BaseModel):
    id: str
    email: str
    name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UrlCreate(BaseModel):
    original_url: str = Field(..., max_length=2000)
    custom_alias: Optional[str] = Field(None, max_length=30)

    @validator("custom_alias")
    def validate_alias(cls, v):
        if v:
            import re
            if not re.match(r"^[a-zA-Z0-9_-]{3,30}$", v):
                raise ValueError(
                    "Alias must be 3-30 characters, letters, numbers, hyphens, or underscores"
                )
        return v

    class Config:
        alias_generator = lambda s: "".join(
            w.capitalize() if i else w for i, w in enumerate(s.split("_"))
        )
        populate_by_name = True


class UrlResponse(BaseModel):
    id: str
    short_code: str = Field(alias="shortCode")
    original_url: str = Field(alias="originalUrl")
    custom_alias: Optional[str] = Field(alias="customAlias")
    click_count: int = Field(alias="clickCount")
    status: str
    created_at: datetime = Field(alias="createdAt")
    expires_at: Optional[datetime] = Field(None, alias="expiresAt")

    class Config:
        from_attributes = True
        populate_by_name = True
        alias_generator = lambda s: "".join(
            w.capitalize() if i else w for i, w in enumerate(s.split("_"))
        )


class UrlStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(ACTIVE|EXPIRED|DISABLED)$")


class ClickCreate(BaseModel):
    url_id: str
    ip_address: Optional[str] = None
    country: Optional[str] = None
    device: Optional[str] = None
    browser: Optional[str] = None
    os: Optional[str] = None
    referrer: Optional[str] = None
    user_agent: Optional[str] = None


class AnalyticsSummary(BaseModel):
    total_clicks: int
    unique_visitors: int
    today_clicks: int
    average_daily_clicks: float


class DeviceBreakdown(BaseModel):
    key: str
    value: int


class BrowserBreakdown(BaseModel):
    key: str
    value: int


class RangeQuery(BaseModel):
    range: str = Field(default="30d", pattern="^(24h|7d|30d|90d|all)$")