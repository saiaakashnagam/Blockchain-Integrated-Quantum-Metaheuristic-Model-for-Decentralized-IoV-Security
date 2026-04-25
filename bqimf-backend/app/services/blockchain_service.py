import hashlib
import json
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import Block

def compute_hash(block_id: int, prev_hash: str, event: str, node: str, trust: float, ts: str, payload: dict) -> str:
    content = str(block_id) + prev_hash + event + node + str(trust) + ts + json.dumps(payload, sort_keys=True)
    return hashlib.sha256(content.encode('utf-8')).hexdigest()

async def get_latest_block(db: AsyncSession) -> Block:
    query = select(Block).order_by(Block.block_id.desc()).limit(1)
    res = await db.execute(query)
    return res.scalars().first()

async def create_genesis_block(db: AsyncSession):
    latest = await get_latest_block(db)
    if latest:
        return latest
        
    ts = datetime.utcnow().isoformat()
    payload = {"message": "Genesis block"}
    curr_hash = compute_hash(0, "0"*64, "GENESIS", "SYS", 1.0, ts, payload)
    
    genesis = Block(
        block_id=0,
        previous_hash="0"*64,
        current_hash=curr_hash,
        event_type="GENESIS",
        node_id="SYS",
        trust_score=1.0,
        policy_id="NONE",
        timestamp=ts,
        verifier="SYS",
        decision_payload=payload
    )
    # Note: manual id setting is tricky depending on db dialect but ok for sqlite
    # Alternatively let autoincrement handle it. The prompt asks for block_id=0 for genesis.
    db.add(genesis)
    await db.commit()
    await db.refresh(genesis)
    return genesis

async def log_event_to_blockchain(db: AsyncSession, event_type: str, node_id: str, trust_score: float, policy_id: str, payload: dict) -> int:
    latest = await get_latest_block(db)
    if not latest:
        latest = await create_genesis_block(db)
        
    next_id = latest.block_id + 1
    prev_hash = latest.current_hash
    ts = datetime.utcnow().isoformat()
    
    curr_hash = compute_hash(next_id, prev_hash, event_type, node_id, trust_score, ts, payload)
    
    new_block = Block(
        block_id=next_id,
        previous_hash=prev_hash,
        current_hash=curr_hash,
        event_type=event_type,
        node_id=node_id,
        trust_score=trust_score,
        policy_id=policy_id,
        timestamp=ts,
        verifier="NODE_MAIN", # simplified
        decision_payload=payload
    )
    db.add(new_block)
    await db.commit()
    await db.refresh(new_block)
    return new_block.block_id

async def verify_chain(db: AsyncSession):
    query = select(Block).order_by(Block.block_id.asc())
    res = await db.execute(query)
    blocks = res.scalars().all()
    
    if not blocks:
        return {"valid": True, "total_blocks": 0, "first_invalid_block_id": None}
        
    prev = "0"*64
    for i, b in enumerate(blocks):
        if i == 0 and b.block_id == 0:
            expected_hash = compute_hash(b.block_id, prev, b.event_type, b.node_id, b.trust_score, b.timestamp, b.decision_payload)
            if expected_hash != b.current_hash:
                return {"valid": False, "total_blocks": len(blocks), "first_invalid_block_id": b.block_id}
            prev = b.current_hash
            continue
            
        if b.previous_hash != prev:
            return {"valid": False, "total_blocks": len(blocks), "first_invalid_block_id": b.block_id}
            
        expected_hash = compute_hash(b.block_id, b.previous_hash, b.event_type, b.node_id, b.trust_score, b.timestamp, b.decision_payload)
        
        if expected_hash != b.current_hash:
            return {"valid": False, "total_blocks": len(blocks), "first_invalid_block_id": b.block_id}
            
        prev = b.current_hash
        
    return {"valid": True, "total_blocks": len(blocks), "first_invalid_block_id": None}

async def get_logs(db: AsyncSession, skip: int, limit: int, node_id: str=None, event_type: str=None):
    query = select(Block)
    if node_id:
        query = query.where(Block.node_id == node_id)
    if event_type:
        query = query.where(Block.event_type == event_type)
        
    query = query.order_by(Block.block_id.desc()).offset(skip).limit(limit)
    res = await db.execute(query)
    return res.scalars().all()
