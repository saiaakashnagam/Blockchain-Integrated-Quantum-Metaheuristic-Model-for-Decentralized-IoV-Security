import numpy as np
import uuid
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, insert, delete
from app.models import ProcessedNode, TrustScore
from app.schemas.trust import QITORunRequest, QITORunResponse

logger = logging.getLogger(__name__)

async def run_qito_optimization(hyperparams: QITORunRequest, db: AsyncSession) -> QITORunResponse:
    # Fetch processed features
    query = select(ProcessedNode)
    result = await db.execute(query)
    nodes = result.scalars().all()
    
    if not nodes:
        raise ValueError("No processed nodes found. Please run preprocessing first.")
        
    num_nodes = len(nodes)
    X = np.zeros((num_nodes, 6))
    y_true = np.zeros(num_nodes)
    node_ids = []
    
    for i, node in enumerate(nodes):
        # Features map: pdr, 1-packet_loss, 1-latency, interaction_frequency, reliability_score, behavior_score
        X[i] = [
            node.pdr,
            1.0 - node.packet_loss,
            1.0 - node.latency,
            node.interaction_frequency,
            node.reliability_score,
            node.behavior_score
        ]
        y_true[i] = 1 if node.is_malicious else 0
        node_ids.append(node.node_id)
        
    # Quantum-Inspired Metaheuristic Implementation
    pop_size = hyperparams.population_size
    generations = hyperparams.generations
    p_tunneling = hyperparams.tunneling_probability
    lr = hyperparams.learning_rate
    threshold = hyperparams.trust_threshold
    
    # Initialize population using Dirichlet distribution (sum = 1)
    # 6 weights corresponding to the 6 features
    population = np.random.dirichlet(np.ones(6), size=pop_size)
    best_fitness = -np.inf
    best_weights = None
    best_scores = None
    
    for gen in range(generations):
        fitness_scores = np.zeros(pop_size)
        all_candidate_scores = []
        
        for k in range(pop_size):
            weights = population[k]
            # Trust score Ti = dot product of X and weights
            T = np.dot(X, weights)
            all_candidate_scores.append(T)
            
            # Predict maliciousness based on threshold
            # < threshold * 0.6 => malicious (class 1)
            # >= threshold * 0.6 => benign/suspicious (class 0)
            y_pred = (T < threshold * 0.6).astype(int)
            
            # Compute fitness: F1-score proxy based on classification accuracy
            TP = np.sum((y_pred == 1) & (y_true == 1))
            FP = np.sum((y_pred == 1) & (y_true == 0))
            FN = np.sum((y_pred == 0) & (y_true == 1))
            TN = np.sum((y_pred == 0) & (y_true == 0))
            
            FAR = FP / (FP + TN) if (FP + TN) > 0 else 0
            FRR = FN / (FN + TP) if (FN + TP) > 0 else 0
            
            accuracy = (TP + TN) / num_nodes
            
            # Objective: Maximize Accuracy, minimize FAR and FRR
            fitness = accuracy - (0.5 * FAR) - (0.5 * FRR)
            fitness_scores[k] = fitness
            
            if fitness > best_fitness:
                best_fitness = fitness
                best_weights = weights
                best_scores = T
                
        # Selection: top 20%
        top_k = max(1, int(pop_size * 0.2))
        elite_indices = np.argsort(fitness_scores)[-top_k:]
        elites = population[elite_indices]
        
        # Generator novel population
        new_population = np.zeros_like(population)
        for i in range(pop_size):
            # Tunneling-inspired random leap
            if np.random.rand() < p_tunneling:
                new_population[i] = np.random.dirichlet(np.ones(6))
            else:
                # Interpolate from elites + Gaussian perturbation
                e1 = elites[np.random.randint(len(elites))]
                e2 = elites[np.random.randint(len(elites))]
                new_w = (e1 + e2) / 2.0
                new_w += np.random.normal(0, lr, size=6)
                new_w = np.clip(new_w, 0.001, 1.0) # Prevent zero or negative weights
                new_population[i] = new_w / np.sum(new_w) # Re-normalize to sum-to-1
                
        population = new_population

    # Post-optimization processing
    run_id = str(uuid.uuid4())
    weights_dict = {
        "w_pdr": float(best_weights[0]),
        "w_packet_loss_inv": float(best_weights[1]),
        "w_latency_inv": float(best_weights[2]),
        "w_interaction": float(best_weights[3]),
        "w_reliability": float(best_weights[4]),
        "w_behavior": float(best_weights[5])
    }
    
    trust_score_records = []
    response_nodes = []
    
    for i, n_id in enumerate(node_ids):
        t_score = float(best_scores[i])
        
        if t_score >= threshold:
            cls = "Trusted"
        elif t_score >= threshold * 0.6:
            cls = "Suspicious"
        else:
            cls = "Malicious"
            
        trust_score_records.append({
            "run_id": run_id,
            "node_id": n_id,
            "trust_score": t_score,
            "classification": cls,
            "weights_used": weights_dict
        })
        
        response_nodes.append({
            "node_id": n_id,
            "trust_score": t_score,
            "classification": cls
        })

    # Clear old trust scores (for simplicity in the prototype, keep only the latest run or just insert)
    # The requirement allows filtering by run_id, so we append.
    await db.execute(insert(TrustScore), trust_score_records)
    await db.commit()
    
    return QITORunResponse(
        optimized_weights=weights_dict,
        run_id=run_id,
        nodes=response_nodes
    )

async def get_trust_scores(db: AsyncSession, run_id: str = None, skip: int = 0, limit: int = 100):
    query = select(TrustScore)
    if run_id:
        query = query.where(TrustScore.run_id == run_id)
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()
