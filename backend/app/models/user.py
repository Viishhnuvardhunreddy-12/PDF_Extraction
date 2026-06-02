from sqlalchemy import Column, Integer, String, TIMESTAMP, text
from app.database.db import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(100))
    email = Column(String(150), unique=True, index=True)
    password = Column(String(255))
    created_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
