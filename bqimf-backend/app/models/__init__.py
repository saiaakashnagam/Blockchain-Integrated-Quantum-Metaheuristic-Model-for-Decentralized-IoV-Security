from sqlalchemy import Column, String, Float, Boolean, Integer, JSON, DateTime
from app.database.db import Base
from datetime import datetime
import uuid

class IoVNode(Base):
    __tablename__ = "iov_nodes"
    
    node_id = Column(String, primary_key=True, index=True)
    node_type = Column(String, nullable=False)
    timestamp = Column(String, nullable=False)
    pdr = Column(Float, nullable=False)
    packet_loss = Column(Float, nullable=False)
    latency = Column(Float, nullable=False)
    interaction_frequency = Column(Float, nullable=False)
    reliability_score = Column(Float, nullable=False)
    speed = Column(Float, nullable=False)
    location = Column(String, nullable=False)
    behavior_score = Column(Float, nullable=False)
    attack_type = Column(String, nullable=True)
    is_malicious = Column(Boolean, nullable=False, default=False)

class ProcessedNode(Base):
    __tablename__ = "processed_nodes"
    
    node_id = Column(String, primary_key=True, index=True)
    pdr = Column(Float, nullable=False)
    packet_loss = Column(Float, nullable=False)
    latency = Column(Float, nullable=False)
    interaction_frequency = Column(Float, nullable=False)
    reliability_score = Column(Float, nullable=False)
    speed = Column(Float, nullable=False)
    behavior_score = Column(Float, nullable=False)
    is_malicious = Column(Boolean, nullable=False)

class TrustScore(Base):
    __tablename__ = "trust_scores"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    run_id = Column(String, index=True)
    node_id = Column(String, index=True)
    trust_score = Column(Float, nullable=False)
    classification = Column(String, nullable=False)
    weights_used = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class PrivacyAgreement(Base):
    __tablename__ = "privacy_agreements"
    
    agreement_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    requester_id = Column(String, index=True)
    resource_id = Column(String, index=True)
    access_level = Column(String, nullable=False)
    expiry_time = Column(String, nullable=False)
    encryption_strength = Column(String, nullable=False)
    conditions = Column(JSON, nullable=False)
    trust_threshold_required = Column(Float, nullable=False)
    decision_reason = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class AccessLog(Base):
    __tablename__ = "access_logs"
    
    log_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    requester_id = Column(String, index=True)
    resource_id = Column(String, index=True)
    decision = Column(String, nullable=False)
    reason = Column(String, nullable=False)
    trust_score = Column(Float, nullable=False)
    agreement_id = Column(String, nullable=True)
    blockchain_ref = Column(Integer, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

class Block(Base):
    __tablename__ = "blockchain_ledger"
    
    block_id = Column(Integer, primary_key=True, autoincrement=True)
    previous_hash = Column(String, nullable=False)
    current_hash = Column(String, nullable=False)
    event_type = Column(String, nullable=False)
    node_id = Column(String, nullable=False)
    trust_score = Column(Float, nullable=False)
    policy_id = Column(String, nullable=True)
    timestamp = Column(String, nullable=False)
    verifier = Column(String, nullable=False)
    decision_payload = Column(JSON, nullable=False)

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    node_id = Column(String, index=True, nullable=True)
    full_name = Column(String, nullable=True)
    car_make = Column(String, nullable=True)
    car_model = Column(String, nullable=True)
    car_year = Column(Integer, nullable=True)
    license_plate = Column(String, nullable=True)
    total_distance_km = Column(Float, default=0.0)
    is_admin = Column(Boolean, default=False)
