#El diseño de las tablas(campaigns, assets, etc).

import uuid
from sqlalchemy import Column, String, ForeignKey, Text, DateTime
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
from .database import Base


class Campaign(Base):
    __tablename__ = 'campaigns'
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    goal = Column(String(255)) 
    status = Column(String(50), default="DRAFT") 
    created_at = Column(DateTime, default=datetime.utcnow)

class Script(Base):
    __tablename__ = 'scripts'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    campaign_id = Column(UUID(as_uuid=True), ForeignKey('campaigns.id'))
    content = Column(Text)
    version = Column(String(10))

class Asset(Base):
    __tablename__ = 'assets'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    campaign_id = Column(UUID(as_uuid=True), ForeignKey('campaigns.id'))
    file_url = Column(String(255))
    type = Column(String(50)) 
    tags = Column(Text)