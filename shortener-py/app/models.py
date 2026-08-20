from sqlalchemy import Column, String, Integer, DateTime, Text, Boolean, func
from sqlalchemy.sql import table, column as sql_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String(50), primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(100))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )


class Url(Base):
    __tablename__ = "urls"

    id = Column(String(50), primary_key=True, index=True)
    user_id = Column(String(50), nullable=False)
    original_url = Column(String(2000), nullable=False)
    short_code = Column(String(20), unique=True, index=True, nullable=False)
    custom_alias = Column(String(30), unique=True, index=True, nullable=True)
    click_count = Column(Integer, default=0)
    status = Column(String(20), default="ACTIVE")
    expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )


class Click(Base):
    __tablename__ = "clicks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    url_id = Column(String(50), nullable=False)
    ip_address = Column(String(50), nullable=True)
    country = Column(String(100), nullable=True)
    device = Column(String(50), nullable=True)
    browser = Column(String(50), nullable=True)
    os = Column(String(50), nullable=True)
    referrer = Column(String(500), nullable=True)
    user_agent = Column(String(500), nullable=True)
    clicked_at = Column(DateTime, server_default=func.now())