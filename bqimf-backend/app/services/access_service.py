from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import IoVNode, PrivacyAgreement, TrustScore, AccessLog
from app.schemas.access import AccessCheckRequest
from app.services.blockchain_service import log_event_to_blockchain

async def evaluate_access_request(req: AccessCheckRequest, db: AsyncSession):
    # 1. Node exists and is not classified malicious
    node_query = select(IoVNode).where(IoVNode.node_id == req.requester_id)
    node_res = await db.execute(node_query)
    node = node_res.scalars().first()
    
    if not node:
        return await _deny_and_log(db, req, 0.0, None, "Requester node does not exist in dataset.")
        
    if node.is_malicious:
        # Check if latest QITO says malicious just in case, but node.is_malicious is ground truth label
        # The prompt says "is not classified malicious" usually meaning by the Trust Engine.
        # Let's get the latest trust score
        pass
        
    trust_query = select(TrustScore).where(TrustScore.node_id == req.requester_id).order_by(TrustScore.created_at.desc())
    trust_res = await db.execute(trust_query)
    latest_trust = trust_res.scalars().first()
    
    t_score = latest_trust.trust_score if latest_trust else 0.5
    cls = latest_trust.classification if latest_trust else ("Malicious" if node.is_malicious else "Trusted")
    
    if cls.lower() == "malicious" or node.is_malicious:
        return await _deny_and_log(db, req, t_score, None, "Node is classified as malicious.")
        
    # 2. Valid privacy agreement exists
    pa_query = select(PrivacyAgreement).where(
        (PrivacyAgreement.requester_id == req.requester_id) & 
        (PrivacyAgreement.resource_id == req.resource_id)
    ).order_by(PrivacyAgreement.created_at.desc())
    
    pa_res = await db.execute(pa_query)
    latest_pa = pa_res.scalars().first()
    
    if not latest_pa:
        return await _deny_and_log(db, req, t_score, None, "No privacy agreement exists for this requester and resource.")
        
    # 3. Trust score >= agreement's trust_threshold_required
    if t_score < latest_pa.trust_threshold_required:
        return await _deny_and_log(db, req, t_score, latest_pa.agreement_id, "Trust score is below the agreement's required threshold.")
        
    # 4. Consent level permits... (Implicit cannot access High/Critical)
    s_level = req.sensitivity.lower()
    c_level = req.consent_status.lower()
    if s_level in ["high", "critical"] and c_level == "implicit":
        return await _deny_and_log(db, req, t_score, latest_pa.agreement_id, "Implicit consent is insufficient for High/Critical sensitivity.")
        
    # 5. Access level is not denied
    if latest_pa.access_level.lower() == "denied":
        return await _deny_and_log(db, req, t_score, latest_pa.agreement_id, "Privacy agreement explicitly denies access.")
        
    # Success
    decision = "Granted"
    reason = "All security and privacy policies satisfied."
    
    # Log to AccessLog
    acc_log = AccessLog(
        requester_id=req.requester_id,
        resource_id=req.resource_id,
        decision=decision,
        reason=reason,
        trust_score=t_score,
        agreement_id=latest_pa.agreement_id
    )
    db.add(acc_log)
    await db.commit()
    await db.refresh(acc_log)
    
    # Log to Blockchain layer
    payload = {
        "access_log_id": acc_log.log_id,
        "resource_id": req.resource_id,
        "sensitivity": req.sensitivity,
        "consent": req.consent_status, 
        "agreement": latest_pa.agreement_id,
        "reason": reason
    }
    block_id = await log_event_to_blockchain(db, event_type="ACCESS_GRANTED", node_id=req.requester_id, trust_score=t_score, policy_id=latest_pa.agreement_id, payload=payload)
    
    # Keep blockchain ref in access log
    acc_log.blockchain_ref = block_id
    await db.commit()
    
    return {
        "decision": decision,
        "reason": reason,
        "trust_score": t_score,
        "agreement_id": latest_pa.agreement_id,
        "blockchain_ref": block_id
    }

async def _deny_and_log(db: AsyncSession, req: AccessCheckRequest, t_score: float, ag_id: str, reason: str):
    acc_log = AccessLog(
        requester_id=req.requester_id,
        resource_id=req.resource_id,
        decision="Denied",
        reason=reason,
        trust_score=t_score,
        agreement_id=ag_id
    )
    db.add(acc_log)
    await db.commit()
    await db.refresh(acc_log)
    
    payload = {
        "access_log_id": acc_log.log_id,
        "resource_id": req.resource_id,
        "reason": reason
    }
    block_id = await log_event_to_blockchain(db, event_type="ACCESS_DENIED", node_id=req.requester_id, trust_score=t_score, policy_id=ag_id, payload=payload)
    
    acc_log.blockchain_ref = block_id
    await db.commit()
    
    return {
        "decision": "Denied",
        "reason": reason,
        "trust_score": t_score,
        "agreement_id": ag_id,
        "blockchain_ref": block_id
    }
