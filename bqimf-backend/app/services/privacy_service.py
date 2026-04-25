import uuid
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import PrivacyAgreement
from app.schemas.privacy import PrivacyCreateRequest

def convert_sensitivity(val: str) -> float:
    # numerical scaling for formula
    mapping = {"low": 0.25, "medium": 0.5, "high": 0.75, "critical": 1.0}
    return mapping.get(val.lower(), 0.5)

def convert_consent(val: str) -> float:
    # numerical scaling for formula
    mapping = {"explicit": 1.0, "delegated": 0.7, "implicit": 0.3}
    return mapping.get(val.lower(), 0.5)

async def create_privacy_agreement(req: PrivacyCreateRequest, db: AsyncSession):
    sensitivity_val = convert_sensitivity(req.data_sensitivity)
    consent_val = convert_consent(req.consent_level)
    
    # Formula: privacy_risk_score = data_sensitivity * (1 - trust_score) * (1 - consent_level)
    # The higher the trust and consent, the lower the risk.
    risk = sensitivity_val * (1.0 - req.trust_score) * (1.0 - consent_val)
    
    # Base Tier matching
    access_levels = ['full', 'partial', 'read-only', 'denied']
    
    if risk < 0.2:
        tier_idx = 0 # full
    elif risk < 0.5:
        tier_idx = 1 # partial
    elif risk < 0.75:
        tier_idx = 2 # read-only
    else:
        tier_idx = 3 # denied

    # Urgency override
    if req.urgency.lower() == 'critical' and risk < 0.75:
        tier_idx = max(0, tier_idx - 1)
        
    final_access = access_levels[tier_idx]
    
    # Parameter mappings
    if final_access == 'full':
        enc = 'AES-128'
        exp = '24 h'
    elif final_access == 'partial':
        enc = 'AES-256'
        exp = '6 h'
    elif final_access == 'read-only':
        enc = 'AES-256-GCM'
        exp = '1 h'
    else:
        enc = 'None'
        exp = '0 h'
        
    agreement = PrivacyAgreement(
        requester_id=req.requester_id,
        resource_id=req.resource_id,
        access_level=final_access,
        expiry_time=exp,
        encryption_strength=enc,
        conditions={"urgency_override_applied": req.urgency.lower() == 'critical'},
        trust_threshold_required=0.5 if final_access == 'read-only' else (0.75 if final_access == 'partial' else 0.9),
        decision_reason=f"Risk Score {risk:.3f} evaluated to {final_access} access."
    )
    
    db.add(agreement)
    await db.commit()
    await db.refresh(agreement)
    
    # Convert created_at datetime to string for response
    response_dict = {
        "agreement_id": agreement.agreement_id,
        "requester_id": agreement.requester_id,
        "resource_id": agreement.resource_id,
        "access_level": agreement.access_level,
        "expiry_time": agreement.expiry_time,
        "encryption_strength": agreement.encryption_strength,
        "conditions": agreement.conditions,
        "trust_threshold_required": agreement.trust_threshold_required,
        "decision_reason": agreement.decision_reason,
        "created_at": agreement.created_at.isoformat()
    }
    
    return response_dict

async def get_privacy_agreements(db: AsyncSession, requester_id: str = None, skip: int = 0, limit: int = 100):
    query = select(PrivacyAgreement)
    if requester_id:
        query = query.where(PrivacyAgreement.requester_id == requester_id)
    query = query.order_by(PrivacyAgreement.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    agreements = result.scalars().all()
    
    responses = []
    for a in agreements:
        responses.append({
            "agreement_id": a.agreement_id,
            "requester_id": a.requester_id,
            "resource_id": a.resource_id,
            "access_level": a.access_level,
            "expiry_time": a.expiry_time,
            "encryption_strength": a.encryption_strength,
            "conditions": a.conditions,
            "trust_threshold_required": a.trust_threshold_required,
            "decision_reason": a.decision_reason,
            "created_at": a.created_at.isoformat()
        })
    return responses
