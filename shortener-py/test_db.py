from app.database import Base, engine
from app.models import User, Url, Click

# Create tables
Base.metadata.create_all(bind=engine)
print("Tables created successfully!")

# Create demo user
from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

user = User(
    id="demo123",
    email="demo@shortly.app",
    password_hash=pwd_context.hash("password123"),
    name="Sushant",
)

from app.database import SessionLocal
db = SessionLocal()
db.add(user)
db.commit()
db.refresh(user)
print(f"User created: {user.email}")

# Create a sample URL
from app.models import Url
import string
import random

characters = string.ascii_letters + string.digits
short_code = "".join(random.choice(characters) for _ in range(5))

url = Url(
    id=f"url_{short_code}",
    user_id=user.id,
    original_url="https://example.com/very/long/url",
    short_code=short_code,
    custom_alias="portfolio",
    status="ACTIVE",
    click_count=0,
)

db.add(url)
db.commit()
db.refresh(url)
print(f"URL created: short_code={short_code}, custom_alias={url.custom_alias}")

# Create a click record
from app.models import Click
click = Click(
    url_id=url.id,
    ip_address="192.168.1.1",
    country="US",
    device="Desktop",
    browser="Chrome",
    os="Windows",
    referrer="https://google.com",
    user_agent="Mozilla/5.0",
)

db.add(click)
db.commit()
print("Click record created")

# Query and display
users = db.query(User).all()
print(f"Users: {[u.email for u in users]}")

urls = db.query(Url).all()
print(f"URLs: {[(u.short_code, u.custom_alias, u.status) for u in urls]}")

clicks = db.query(Click).all()
print(f"Clicks: {len(clicks)}")

db.close()
print("\nDatabase setup complete!")