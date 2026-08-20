from fastapi import APIRouter, Depends, HTTPException, status, Request, Response, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel, Field

from app.database import SessionLocal, Base
from app.models import User, Url, Click
from app.schemas import (
    UserCreate,
    UserResponse,
    UrlCreate,
    UrlResponse,
    UrlStatusUpdate,
    ClickCreate,
    AnalyticsSummary,
    DeviceBreakdown,
    BrowserBreakdown,
    RangeQuery,
)
from app.core.config import settings
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

router = APIRouter(prefix="/api", tags=["URL Shortener"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(db: Session = Depends(get_db), request: Request = None):
    """Get the current user from the database.
    In a full implementation, this would verify a JWT token from cookies.
    For this demo, we'll use a simple session-based approach or query param."""
    # For demo purposes, get user by email from query param or default
    user_email = request.query_params.get("user_email") if request else None
    if user_email:
        user = db.query(User).filter(User.email == user_email).first()
        if user:
            return user
    # Default demo user
    user = db.query(User).filter(User.email == "demo@shortly.app").first()
    if not user:
        user = User(
            id="demo123",
            email="demo@shortly.app",
            password_hash=pwd_context.hash("password123"),
            name="Sushant",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


@router.post("/auth/register", response_model=UserResponse)
def register(user_create: UserCreate, db: Session = Depends(get_db)):
    """Register a new user."""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_create.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    # Hash password
    password_hash = pwd_context.hash(user_create.password)

    # Create user
    user = User(
        id=user_create.email[:20],  # Simple ID generation
        email=user_create.email,
        name=user_create.name,
        password_hash=password_hash,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return user


@router.post("/auth/login")
def login(
    request: Request,
    db: Session = Depends(get_db),
):
    """Login user and return user info."""
    # For demo, return the default user
    user = get_current_user(db, request)
    return {"user": {"id": user.id, "email": user.email, "name": user.name}}


@router.get("/auth/me")
def auth_me(
    request: Request,
    db: Session = Depends(get_db),
):
    """Get the currently authenticated user."""
    user = get_current_user(db, request)
    return {"user": {"id": user.id, "email": user.email, "name": user.name}}


@router.post("/auth/logout")
def auth_logout():
    """Logout user."""
    return {"success": True, "message": "Logged out"}


class ChangePassword(BaseModel):
    password: str = Field(..., min_length=6)
    confirmPassword: str = Field(..., min_length=6)


@router.post("/auth/changepassword")
def change_password(
    body: ChangePassword,
    db: Session = Depends(get_db),
    request: Request = None,
):
    """Change the current user's password."""
    if body.password != body.confirmPassword:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match",
        )
    user = get_current_user(db, request)
    user.password_hash = pwd_context.hash(body.password)
    db.commit()
    return {"success": True, "message": "Password changed successfully"}


@router.post("/urls", status_code=status.HTTP_201_CREATED)
def create_url(
    url_create: UrlCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a short URL."""
    # Generate short code
    import string
    import random

    characters = string.ascii_letters + string.digits
    short_code = "".join(random.choice(characters) for _ in range(5))

    # Check if custom alias is available
    custom_alias = url_create.custom_alias
    if custom_alias:
        existing_alias = db.query(Url).filter(Url.custom_alias == custom_alias).first()
        if existing_alias:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This alias is already taken",
            )
    else:
        custom_alias = None

    # Create URL
    url = Url(
        id=f"url_{short_code}",
        user_id=current_user.id,
        original_url=url_create.original_url,
        short_code=short_code,
        custom_alias=custom_alias,
        status="ACTIVE",
    )
    db.add(url)
    db.commit()
    db.refresh(url)

    return {"data": UrlResponse.model_validate(url).model_dump(by_alias=True)}


@router.get("/urls")
def list_urls(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    status_filter: Optional[str] = Query(None, alias="status"),
    search: Optional[str] = None,
    sort: Optional[str] = "createdAt",
    order: Optional[str] = "desc",
    page: int = 1,
    limit: int = 10,
):
    """List user's URLs with optional filtering and pagination."""
    query = db.query(Url).filter(Url.user_id == current_user.id)

    if status_filter:
        query = query.filter(Url.status == status_filter)

    if search:
        query = query.filter(
            (Url.original_url.contains(search))
            | (Url.short_code.contains(search))
            | (Url.custom_alias.contains(search))
        )

    # Sorting
    sortable = {
        "createdAt": Url.created_at,
        "clicks": Url.click_count,
    }
    sort_col = sortable.get(sort, Url.created_at)
    if order == "asc":
        query = query.order_by(sort_col.asc())
    else:
        query = query.order_by(sort_col.desc())

    total = query.count()
    pages = max(1, (total + limit - 1) // limit) if limit > 0 else 1
    offset = (page - 1) * limit if page > 1 else 0

    urls = query.limit(limit).offset(offset).all()

    # Serialize with camelCase via schema
    items = [UrlResponse.model_validate(u) for u in urls]

    return {
        "data": {
            "urls": items,
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total,
                "pages": pages,
            },
        }
    }


@router.get("/urls/check-alias", responses={409: {"description": "Alias taken"}})
def check_alias(
    alias: str,
    db: Session = Depends(get_db),
):
    """Check if a custom alias is available."""
    existing = db.query(Url).filter(Url.custom_alias == alias).first()
    if existing:
        return {"available": False, "detail": "Alias already taken"}
    return {"available": True}


@router.get("/urls/{url_id}/qr")
def get_qr_code_url(url_id: str, db: Session = Depends(get_db)):
    """Get QR code for a URL."""
    url = db.query(Url).filter(Url.id == url_id).first()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="URL not found"
        )
    import qrcode
    import io

    short_url = f"https://shortly.app/{url.short_code or url.custom_alias}"
    img = qrcode.make(short_url)
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    return Response(content=buffered.getvalue(), media_type="image/png")


@router.get("/urls/{url_id}")
def get_url(
    url_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific URL by ID."""
    url = db.query(Url).filter(Url.id == url_id).first()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="URL not found"
        )
    if url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )
    return {"data": UrlResponse.model_validate(url).model_dump(by_alias=True)}


@router.put("/urls/{url_id}")
def update_url(
    url_id: str,
    url_update: UrlCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a URL."""
    url = db.query(Url).filter(Url.id == url_id).first()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="URL not found"
        )
    if url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )

    # Update fields
    if url_update.original_url:
        url.original_url = url_update.original_url
    if url_update.custom_alias:
        # Check if new alias is available
        existing = db.query(Url).filter(Url.custom_alias == url_update.custom_alias).first()
        if existing and existing.id != url_id:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This alias is already taken",
            )
        url.custom_alias = url_update.custom_alias

    db.commit()
    db.refresh(url)
    return {"data": UrlResponse.model_validate(url).model_dump(by_alias=True)}


@router.delete("/urls/{url_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_url(
    url_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a URL."""
    url = db.query(Url).filter(Url.id == url_id).first()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="URL not found"
        )
    if url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )
    db.delete(url)
    db.commit()
    return None


@router.patch("/urls/{url_id}/status")
def update_url_status(
    url_id: str,
    status_update: UrlStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update URL status (ACTIVE/EXPIRED/DISABLED)."""
    url = db.query(Url).filter(Url.id == url_id).first()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="URL not found"
        )
    if url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )
    url.status = status_update.status
    db.commit()
    db.refresh(url)
    return {"data": UrlResponse.model_validate(url).model_dump(by_alias=True)}


@router.get("/urls/check-alias", responses={409: {"description": "Alias taken"}})
def check_alias(
    alias: str,
    db: Session = Depends(get_db),
):
    """Check if a custom alias is available."""
    existing = db.query(Url).filter(Url.custom_alias == alias).first()
    if existing:
        return {"available": False, "detail": "Alias already taken"}
    return {"available": True}


@router.get("/urls/{url_id}/analytics", response_model=AnalyticsSummary)
def get_analytics(
    url_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    range_query: RangeQuery = Depends(),
):
    """Get analytics for a URL."""
    url = db.query(Url).filter(Url.id == url_id).first()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="URL not found"
        )
    if url.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Access denied"
        )

    # Get clicks for this URL
    from sqlalchemy import func

    # Build date filter based on range
    from sqlalchemy import text

    now = func.now()
    if range_query.range == "24h":
        date_filter = func.date_sub(now, text("INTERVAL 1 DAY"))
    elif range_query.range == "7d":
        date_filter = func.date_sub(now, text("INTERVAL 7 DAY"))
    elif range_query.range == "30d":
        date_filter = func.date_sub(now, text("INTERVAL 30 DAY"))
    elif range_query.range == "90d":
        date_filter = func.date_sub(now, text("INTERVAL 90 DAY"))
    else:
        date_filter = None

    # Query clicks
    query = db.query(Click).filter(Click.url_id == url_id)
    if date_filter:
        query = query.filter(Click.clicked_at >= date_filter)

    clicks = query.all()

    # Calculate summary
    total_clicks = len(clicks)
    unique_visitors = len(set(click.ip_address for click in clicks if click.ip_address))
    today_clicks = len(
        [c for c in clicks if c.clicked_at and c.clicked_at >= func.now() - 86400]
    )

    # Calculate average daily clicks
    if range_query.range != "all" and total_clicks > 0:
        from datetime import timedelta
        days = {
            "24h": 1,
            "7d": 7,
            "30d": 30,
            "90d": 90,
        }
        avg_daily = total_clicks / days.get(range_query.range, 30)
    else:
        avg_daily = round(total_clicks / 30, 2) if total_clicks > 0 else 0

    return AnalyticsSummary(
        total_clicks=total_clicks,
        unique_visitors=unique_visitors,
        today_clicks=today_clicks,
        average_daily_clicks=avg_daily,
    )


@router.get("/qr/{short_code}")
def get_qr_code(short_code: str):
    """Get QR code for a short code."""
    import qrcode
    import io
    import base64

    url = f"https://shortly.app/{short_code}"
    img = qrcode.make(url)
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_base64 = base64.b64encode(buffered.getvalue()).decode()
    return {"qr_code": f"data:image/png;base64,{img_base64}"}


@router.get("/dashboard/stats")
def dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    include_most_visited: Optional[bool] = Query(
        None, alias="includeMostVisited"
    ),
):
    """Get overall dashboard stats for the current user."""
    from sqlalchemy import func

    urls = db.query(Url).filter(Url.user_id == current_user.id).all()
    total_urls = len(urls)
    active_links = len([u for u in urls if u.status == "ACTIVE"])
    expired_links = len([u for u in urls if u.status == "EXPIRED"])

    total_clicks = sum(u.click_count or 0 for u in urls)

    result = {
        "totalUrls": total_urls,
        "totalClicks": total_clicks,
        "activeLinks": active_links,
        "expiredLinks": expired_links,
    }

    if include_most_visited:
        most_visited = max(urls, key=lambda u: u.click_count or 0, default=None)
        result["mostVisited"] = (
            {
                "id": most_visited.id,
                "shortCode": most_visited.short_code,
                "originalUrl": most_visited.original_url,
                "clicks": most_visited.click_count or 0,
            }
            if most_visited
            else None
        )

    return result


@router.get("/dashboard/analytics")
def dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    range_query: RangeQuery = Depends(),
):
    """Get click analytics across all of the user's URLs."""
    from sqlalchemy import func

    url_ids = [
        u.id for u in db.query(Url).filter(Url.user_id == current_user.id).all()
    ]

    query = db.query(Click)
    if url_ids:
        query = query.filter(Click.url_id.in_(url_ids))
    else:
        query = query.filter(False)

    # Range filter
    from datetime import datetime, timedelta

    now = datetime.utcnow()
    if range_query.range == "24h":
        start = now - timedelta(days=1)
    elif range_query.range == "7d":
        start = now - timedelta(days=7)
    elif range_query.range == "90d":
        start = now - timedelta(days=90)
    else:
        start = now - timedelta(days=30)

    if range_query.range != "all":
        query = query.filter(Click.clicked_at >= start)

    clicks = query.all()

    total_clicks = len(clicks)
    unique_visitors = len(set(c.ip_address for c in clicks if c.ip_address))
    today_clicks = len(
        [c for c in clicks if c.clicked_at and c.clicked_at >= now - timedelta(days=1)]
    )
    days = {"24h": 1, "7d": 7, "30d": 30, "90d": 90}
    avg_daily = (
        round(total_clicks / days.get(range_query.range, 30), 2)
        if total_clicks > 0
        else 0
    )

    # Breakdowns
    def count_by(field):
        counts = {}
        for c in clicks:
            val = getattr(c, field)
            if val:
                counts[val] = counts.get(val, 0) + 1
        return counts

    # Timeline (last 14 days)
    timeline = {}
    for i in range(13, -1, -1):
        day = (now - timedelta(days=i)).date()
        timeline[day.isoformat()] = 0
    for c in clicks:
        if c.clicked_at:
            day = c.clicked_at.date()
            if day.isoformat() in timeline:
                timeline[day.isoformat()] += 1

    return {
        "summary": {
            "totalClicks": total_clicks,
            "uniqueVisitors": unique_visitors,
            "todayClicks": today_clicks,
            "averageDailyClicks": avg_daily,
        },
        "devices": count_by("device"),
        "browsers": count_by("browser"),
        "operatingSystems": count_by("os"),
        "countries": count_by("country"),
        "referrers": count_by("referrer"),
        "clickTimeline": timeline,
    }


@router.get("/redirect/{short_code}")
def redirect_short_link(
    short_code: str,
    request: Request,
    db: Session = Depends(get_db),
):
    """Resolve a short code/alias to its original URL and record a click."""
    url = (
        db.query(Url)
        .filter(
            (Url.short_code == short_code) | (Url.custom_alias == short_code)
        )
        .first()
    )
    if not url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Short link not found"
        )
    if url.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_410_GONE, detail="Short link is not active"
        )

    # Record a click
    user_agent = request.headers.get("user-agent", "") if request else ""
    ip_address = (
        request.client.host if request and request.client else None
    )

    click = Click(
        url_id=url.id,
        ip_address=ip_address,
        user_agent=user_agent,
        referrer=request.headers.get("referer", "") if request else "",
    )
    db.add(click)
    url.click_count = (url.click_count or 0) + 1
    db.commit()

    return {"originalUrl": url.original_url}


@router.get("/")
def root():
    return {"message": "URL Shortener API is running"}


# Include the router in the main app
# This file would be imported in main.py