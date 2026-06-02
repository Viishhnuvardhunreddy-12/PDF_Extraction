from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, text, ForeignKey
from app.database.db import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    file_name = Column(String(255))
    file_path = Column(Text)
    file_type = Column(String(20))
    uploaded_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))
