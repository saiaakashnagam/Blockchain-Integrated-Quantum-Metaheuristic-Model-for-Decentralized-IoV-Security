import asyncio
import numpy as np
from datetime import datetime
from app.database.db import AsyncSessionLocal
from app.models import IoVNode
from app.database.init_db import init_db

async def seed_database():
    print("Initializing Database tables...")
    await init_db()
    
    print("Generating synthetic dataset (200 records)...")
    
    np.random.seed(42)
    records = []
    
    for i in range(200):
        # Let's create a mix of benign (80%) and malicious/suspicious (20%)
        is_malicious = bool(np.random.choice([True, False], p=[0.2, 0.8]))
        
        node_id = f"V-{1000 + i}"
        node_type = np.random.choice(["Vehicle", "RSU", "Edge Server"], p=[0.7, 0.2, 0.1])
        ts = datetime.utcnow().isoformat()
        
        if not is_malicious:
            pdr = np.random.uniform(0.85, 1.0)
            packet_loss = np.random.uniform(0.0, 0.15)
            latency = np.random.uniform(5.0, 50.0)
            interaction_freq = np.random.uniform(10, 100)
            reliability = np.random.uniform(0.8, 1.0)
            speed = np.random.uniform(0.0, 120.0)
            behavior_score = np.random.uniform(0.8, 1.0)
            attack = ""
        else:
            # Degraded metrics for malicious nodes
            pdr = np.random.uniform(0.2, 0.7)
            packet_loss = np.random.uniform(0.3, 0.8)
            latency = np.random.uniform(100.0, 500.0)
            interaction_freq = np.random.uniform(0, 20)
            reliability = np.random.uniform(0.1, 0.5)
            speed = np.random.uniform(0.0, 150.0)
            behavior_score = np.random.uniform(0.1, 0.4)
            attack = np.random.choice(["DDoS", "Sybil", "Blackhole", "Replay"])
        
        node = IoVNode(
            node_id=node_id,
            node_type=node_type,
            timestamp=ts,
            pdr=pdr,
            packet_loss=packet_loss,
            latency=latency,
            interaction_frequency=interaction_freq,
            reliability_score=reliability,
            speed=speed,
            location=f"LOC-{np.random.randint(1, 50)}",
            behavior_score=behavior_score,
            attack_type=attack,
            is_malicious=is_malicious
        )
        records.append(node)
        
    async with AsyncSessionLocal() as session:
        session.add_all(records)
        
        # Seed default users
        from app.models import User
        from app.services.auth_service import get_password_hash
        
        # Admin
        admin = User(
            email="admin@bqimf.com",
            hashed_password=get_password_hash("admin123"),
            full_name="System Administrator",
            is_admin=True
        )
        
        # Regular User linked to the first node
        user = User(
            email="user@bqimf.com",
            hashed_password=get_password_hash("user123"),
            full_name="Alice Driver",
            node_id="V-1000",
            car_make="Tesla",
            car_model="Model 3",
            car_year=2023,
            license_plate="XYZ-7890",
            total_distance_km=12450.5,
            is_admin=False
        )
        
        session.add(admin)
        session.add(user)
        
        await session.commit()
        
    print(f"Successfully inserted 200 IoV Nodes and default users (admin@bqimf.com, user@bqimf.com).")

if __name__ == "__main__":
    asyncio.run(seed_database())
