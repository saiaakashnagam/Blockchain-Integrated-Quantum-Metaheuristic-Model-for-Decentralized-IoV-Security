# BQIMF Backend

Blockchain-Based Quantum-Inspired Metaheuristic Framework for Decentralized IoV Security.

## Prerequisites
- Python 3.10+
- (Optional) PostgreSQL server

## Setup
1. Standard setup:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

2. Configuration variables:
Copy the `.env.example` structure to `.env`:
```bash
cp .env.example .env
```
(By default, it uses SQLite locally for rapid prototyping).

3. Seed Initial Database:
```bash
python seed.py
```

4. Start FastAPI Server:
```bash
uvicorn app.main:app --reload --port 5000
```
Swagger UI available at: `http://localhost:5000/docs`.

### Modules Implemented
- **Module 1**: Dataset Pandas Uploader
- **Module 2**: Sklearn Preprocessing Engine
- **Module 3**: QITO Trust Optimization (NumPy Metaheuristics)
- **Module 4**: Privacy Agreement Negotiator
- **Module 5**: Access Decision Controller
- **Module 6**: SHA-256 Ledger Verifier
- **Module 7**: Metrics & Comparison Benchmarks
- **Module 8**: PDF / CSV Export Toolings
