import pandas as pd
import io
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models import TrustScore, Block
from app.services.metrics_service import generate_metrics_comparison
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors

async def export_trust_report(db: AsyncSession):
    q = await db.execute(select(TrustScore).order_by(TrustScore.created_at.desc()))
    scores = q.scalars().all()
    
    data = [{
        "node_id": s.node_id,
        "trust_score": s.trust_score,
        "classification": s.classification,
        "weights_used": s.weights_used,
        "run_id": s.run_id
    } for s in scores]
    
    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=trust-report.csv"
    return response

async def export_evaluation_report(db: AsyncSession):
    metrics = await generate_metrics_comparison(db)
    df = pd.DataFrame(metrics)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=evaluation-report.csv"
    return response

async def export_audit_report(db: AsyncSession):
    q = await db.execute(select(Block).order_by(Block.block_id.asc()))
    blocks = q.scalars().all()
    
    data = [{
        "block_id": b.block_id,
        "previous_hash": b.previous_hash,
        "current_hash": b.current_hash,
        "event_type": b.event_type,
        "node_id": b.node_id,
        "trust_score": b.trust_score,
        "timestamp": b.timestamp
    } for b in blocks]
    
    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=audit-ledger.csv"
    return response

async def generate_pdf_summary(db: AsyncSession):
    metrics = await generate_metrics_comparison(db)
    q = await db.execute(select(TrustScore).order_by(TrustScore.trust_score.desc()).limit(10))
    top_nodes = q.scalars().all()
    
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Title
    c.setFont("Helvetica-Bold", 20)
    c.drawString(50, height - 50, "BQIMF IoV Security Framework - Evaluation Summary")
    c.setFont("Helvetica", 12)
    c.drawString(50, height - 70, "Confidential Audit & Metrics Report")
    
    y = height - 120
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y, "1. Comparison Metrics")
    y -= 25
    
    c.setFont("Helvetica-Bold", 10)
    c.drawString(50, y, "Model")
    c.drawString(200, y, "Accuracy")
    c.drawString(280, y, "F1")
    c.drawString(340, y, "FAR")
    c.drawString(400, y, "FRR")
    c.drawString(460, y, "Latency(ms)")
    y -= 20
    
    c.setFont("Helvetica", 10)
    for m in metrics:
        c.drawString(50, y, m["model"][:25])
        c.drawString(200, y, f"{m['accuracy']:.2f}%")
        c.drawString(280, y, f"{m['f1']:.2f}%")
        c.drawString(340, y, f"{m['far']:.2f}%")
        c.drawString(400, y, f"{m['frr']:.2f}%")
        c.drawString(460, y, f"{m['latency']:.1f}")
        y -= 20
        
    y -= 30
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, y, "2. Top 10 High-Trust Nodes")
    y -= 25
    c.setFont("Helvetica", 10)
    for n in top_nodes:
        c.drawString(50, y, f"Node: {n.node_id} - Score: {n.trust_score:.4f} ({n.classification})")
        y -= 15
        
    c.save()
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=pdf-summary.pdf"})
