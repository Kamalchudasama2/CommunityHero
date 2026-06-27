# =======================================================================
# MODULE: FASTAPI CORE API BACKEND
# File: /backend/main.py
# =======================================================================

import os
import sys
import uuid
import json
import datetime
from typing import List, Optional, Dict
from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine
from sqlalchemy.orm import list_collections, sessionmaker, Session

# Support clean imports from within local folder
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models import (
    Base, Department, User, Report, Worker, VerificationLog, Notification, Prediction,
    IssueStatus, IssueCategory, UserRole, VoteType,
    CoordinatesModel, DepartmentBase, UserBase, ReportSubmitRequest, ReportResponse,
    VerificationVoteRequest, WorkerBase, PredictionBase
)
from duplicate_service import DuplicateService
from prediction_service import PredictionService
from reward_service import RewardService
from routing_engine import RoutingEngine

# =======================================================================
# 1. DATABASE & ORM SETUP
# =======================================================================

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./community_hero.db")

# SQLite connection requires disabling thread safety constraints
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =======================================================================
# 2. FASTAPI DEVICE APP INITIALIZATION
# =======================================================================

app = FastAPI(
    title="Community Hero - REST API Engine",
    description="High-performance backend utilizing SQLAlchemy persistence and AI classification services.",
    version="2.0.0",
)

# Enable CORS for local/container dev operations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- STARTUP HOOK & DATABASE SEEDING ---
@app.on_event("startup")
def startup_event():
    # Automatically generate tables if they do not exist
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Seed Departments
        if db.query(Department).count() == 0:
            depts = [
                Department(id="dept-1", name="Roads Department", code="ROAD", admin_name="Chief Eng. Robert Vance", active_workers=4, sla_target_hours=24, resolution_rate=88.0),
                Department(id="dept-2", name="Utility & Water Department", code="WATER", admin_name="Director Linda Chang", active_workers=3, sla_target_hours=12, resolution_rate=94.0),
                Department(id="dept-3", name="Electricity Department", code="ELECT", admin_name="Superintendent Jim Brody", active_workers=2, sla_target_hours=8, resolution_rate=91.0),
                Department(id="dept-4", name="Municipal & Sanitation Corporation", code="MUNI", admin_name="Commissioner David Kim", active_workers=6, sla_target_hours=48, resolution_rate=82.0)
            ]
            db.add_all(depts)
            db.commit()

        # 2. Seed Users
        if db.query(User).count() == 0:
            users = [
                User(id="user-1", name="Alex Rivera", email="alex.rivera@community.org", role=UserRole.citizen, points=340, reputation=92, badges=json.dumps(["First Rep", "Pothole Patrol", "Verification Squad"]), solved_count=12, reported_count=15),
                User(id="user-2", name="Sarah Jenkins", email="sarah.j@government.gov", role=UserRole.authority, points=120, reputation=98, badges=json.dumps(["Civic Leader", "SLA Master"]), solved_count=45, reported_count=1),
                User(id="user-3", name="Marcus Cole", email="marcus.c@utilityteam.org", role=UserRole.worker, points=850, reputation=96, badges=json.dumps(["Super Fixer", "Speed Daemon", "Community Hero"]), solved_count=38, reported_count=0),
                User(id="user-4", name="Elena Rostova", email="elena.r@community.org", role=UserRole.moderator, points=620, reputation=95, badges=json.dumps(["Spam Shield", "Elite Verifier"]), solved_count=5, reported_count=8)
            ]
            db.add_all(users)
            db.commit()

        # 3. Seed Reports
        if db.query(Report).count() == 0:
            reports = [
                Report(
                    id="rep-1",
                    title="Deep Pothole on Pine & 4th Avenue",
                    category=IssueCategory.pothole,
                    description="Extremely deep pothole that is damaging car rims. Already caused one flat tire this morning. Needs patch filling immediately.",
                    status=IssueStatus.submitted,
                    severity="high",
                    confidence=96.0,
                    department_id="dept-1",
                    coordinates_lat=37.7749,
                    coordinates_lng=-122.4194,
                    address_display="Corner of Pine St and 4th Ave",
                    image_url="https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=800",
                    reporter_id="user-1",
                    reporter_name="Alex Rivera",
                    votes_count=3,
                    comments_count=2,
                    estimated_resolution_time=datetime.datetime.utcnow() + datetime.timedelta(hours=20)
                ),
                Report(
                    id="rep-2",
                    title="Major Main Sewer Line Leakage",
                    category=IssueCategory.water_leakage,
                    description="Clean water pouring out of a cracked main sidewalk pipe. Creating a massive puddle and flooding surrounding driveways for blocks.",
                    status=IssueStatus.assigned,
                    severity="critical",
                    confidence=98.0,
                    department_id="dept-2",
                    coordinates_lat=37.7833,
                    coordinates_lng=-122.4167,
                    address_display="842 Broadway Street",
                    image_url="https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800",
                    reporter_id="user-4",
                    reporter_name="Elena Rostova",
                    votes_count=14,
                    comments_count=5,
                    assigned_worker_id="worker-2",
                    estimated_resolution_time=datetime.datetime.utcnow() + datetime.timedelta(hours=4)
                ),
                Report(
                    id="rep-3",
                    title="Overflowing Street Garbage Cans",
                    category=IssueCategory.garbage,
                    description="Bags of trash piled up outside the public bin. Stray dogs are scattering trash across the street. Severe smell.",
                    status=IssueStatus.resolved,
                    severity="medium",
                    confidence=95.0,
                    department_id="dept-4",
                    coordinates_lat=37.7699,
                    coordinates_lng=-122.4468,
                    address_display="Civic Center Plaza",
                    image_url="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?q=80&w=800",
                    after_image_url="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800",
                    reporter_id="user-1",
                    reporter_name="Alex Rivera",
                    votes_count=8,
                    comments_count=4,
                    assigned_worker_id="worker-4",
                    estimated_resolution_time=datetime.datetime.utcnow() - datetime.timedelta(hours=12)
                )
            ]
            db.add_all(reports)
            db.commit()

        # 4. Seed Workers
        if db.query(Worker).count() == 0:
            workers = [
                Worker(id="worker-1", name="Dave Miller", department_code="ROAD", status="idle"),
                Worker(id="worker-2", name="Marcus Cole", department_code="WATER", status="assigned", active_report_id="rep-2"),
                Worker(id="worker-3", name="Suresh Patil", department_code="ELECT", status="idle"),
                Worker(id="worker-4", name="Jane Foster", department_code="MUNI", status="idle")
            ]
            db.add_all(workers)
            db.commit()

        # 5. Seed Predictions
        if db.query(Prediction).count() == 0:
            preds = [
                Prediction(id="pred-1", category=IssueCategory.pothole, coordinates_lat=37.7812, coordinates_lng=-122.4112, address_display="6th St near Market", risk_score=84, prediction_factors=json.dumps(["Heavy transit traffic", "Age of asphalt > 12 yrs", "Failing drainage foundation", "Recent humidity increase"])),
                Prediction(id="pred-2", category=IssueCategory.water_leakage, coordinates_lat=37.7602, coordinates_lng=-122.4410, address_display="Cole Valley High Pressure Zone", risk_score=78, prediction_factors=json.dumps(["Corrosive soil history", "Operating pressure spike", "Pipe installation year: 1974", "Recent temperature dilation"])),
                Prediction(id="pred-3", category=IssueCategory.garbage, coordinates_lat=37.7715, coordinates_lng=-122.4205, address_display="Mission Street Corridor", risk_score=92, prediction_factors=json.dumps(["Major tourist festival weekend", "High local food waste history", "Reduced weekend truck capacity"])),
                Prediction(id="pred-4", category=IssueCategory.broken_streetlight, coordinates_lat=37.7850, coordinates_lng=-122.4030, address_display="Union Square Alleyways", risk_score=65, prediction_factors=json.dumps(["Failing capacitor series line", "Recent storm voltage surges", "Maintenance log overdue by 130 days"]))
            ]
            db.add_all(preds)
            db.commit()

        # Create unique constraint indexes if SQL engine allows
        print("[FASTAPI] DB bootstrap initiated and seeded successfully with playground data.")
    except Exception as e:
        print(f"[FASTAPI] Could not perform database automatic seed: {e}")
    finally:
        db.close()


# =======================================================================
# 3. CORE ROUTING ENDPOINTS
# =======================================================================

@app.get("/")
@app.get("/api")
def read_root():
    return {
        "status": "healthy",
        "service": "Community Hero Backend Engine",
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "database": DATABASE_URL.split(":")[0],
        "ai_enabled": True
    }

# --- 1. Dashboard Statistics ---
@app.get("/api/dashboard")
@app.get("/dashboard")
def get_dashboard_data(db: Session = Depends(get_db)):
    reports = db.query(Report).all()
    active_count = sum(1 for r in reports if r.status != IssueStatus.resolved)
    resolved_count = sum(1 for r in reports if r.status == IssueStatus.resolved)
    total_count = len(reports)
    resolution_rate = int(round((resolved_count / total_count) * 100)) if total_count > 0 else 100
    
    # Category counts
    category_counts = {}
    for r in reports:
        cat_str = r.category.value if hasattr(r.category, "value") else str(r.category)
        category_counts[cat_str] = category_counts.get(cat_str, 0) + 1
        
    # Severity breakdown
    severity_counts = {"low": 0, "medium": 0, "high": 0, "critical": 0}
    for r in reports:
        sev = r.severity.lower() if r.severity else "medium"
        if sev in severity_counts:
            severity_counts[sev] += 1
            
    # Workers & Departments list
    depts = db.query(Department).all()
    workers = db.query(Worker).all()
    
    return {
        "activeCount": active_count,
        "resolvedCount": resolved_count,
        "totalCount": total_count,
        "resolutionRate": resolution_rate,
        "averageResolutionHours": "16.2 hrs",
        "categoryCounts": category_counts,
        "severityCounts": severity_counts,
        "departments": [{
            "id": d.id,
            "name": d.name,
            "code": d.code,
            "adminName": d.admin_name,
            "activeWorkers": d.active_workers,
            "slaTargetHours": d.sla_target_hours,
            "resolutionRate": d.resolution_rate
        } for d in depts],
        "workers": [{
            "id": w.id,
            "name": w.name,
            "departmentCode": w.department_code,
            "status": w.status,
            "activeReportId": w.active_report_id
        } for w in workers]
    }

# --- 2. Live Issues Fetch ---
@app.get("/api/issues")
@app.get("/issues")
def get_all_issues(db: Session = Depends(get_db)):
    reports = db.query(Report).all()
    output_reports = []
    for r in reports:
        worker_name = None
        if r.assigned_worker_id:
            worker = db.query(Worker).filter(Worker.id == r.assigned_worker_id).first()
            if worker:
                worker_name = worker.name
                
        # Read voted user ids
        voted_users = [v[0] for v in db.query(VerificationLog.user_id).filter(VerificationLog.report_id == r.id).all()]
                
        output_reports.append({
            "id": r.id,
            "title": r.title,
            "category": r.category.value if hasattr(r.category, "value") else str(r.category),
            "description": r.description,
            "status": r.status.value if hasattr(r.status, "value") else str(r.status),
            "severity": r.severity or "medium",
            "confidence": r.confidence,
            "department": db.query(Department).filter(Department.id == r.department_id).first().name if r.department_id else "Roads Department",
            "coordinates": {
                "lat": r.coordinates_lat,
                "lng": r.coordinates_lng,
                "address": r.address_display or "Street Coordinates"
            },
            "imageUrl": r.image_url,
            "afterImageUrl": r.after_image_url,
            "reporterId": r.reporter_id or "user-1",
            "reporterName": r.reporter_name or "Alex Rivera",
            "createdAt": r.created_at.isoformat() if r.created_at else datetime.datetime.utcnow().isoformat(),
            "updatedAt": r.updated_at.isoformat() if r.updated_at else datetime.datetime.utcnow().isoformat(),
            "votesCount": r.votes_count,
            "votedUserIds": voted_users,
            "commentsCount": r.comments_count,
            "isDuplicate": r.is_duplicate,
            "duplicateOfId": r.duplicate_of_id,
            "workerId": r.assigned_worker_id,
            "workerName": worker_name,
            "estimatedResolution": r.estimated_resolution_time.isoformat() if r.estimated_resolution_time else None
        })
    return {"reports": output_reports}

# --- 3. User Profiles Data ---
@app.get("/api/users")
@app.get("/users")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    user_list = []
    for u in users:
        badges = u.badges
        if isinstance(badges, str):
            try:
                badges = json.loads(badges)
            except Exception:
                badges = []
        user_list.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role.value if hasattr(u.role, "value") else str(u.role),
            "points": u.points,
            "reputation": u.reputation,
            "badges": badges or [],
            "solvedCount": u.solved_count,
            "reportedCount": u.reported_count
        })
    return {"users": user_list}

# --- 4. Prediction Zones Feed ---
@app.get("/api/predictions")
@app.get("/predictions")
def get_all_predictions(db: Session = Depends(get_db)):
    preds = db.query(Prediction).all()
    output_preds = []
    for p in preds:
        factors = p.prediction_factors
        if isinstance(factors, str):
            try:
                factors = json.loads(factors)
            except Exception:
                factors = []
        output_preds.append({
            "id": p.id,
            "category": p.category.value if hasattr(p.category, "value") else str(p.category),
            "coordinates": {
                "lat": p.coordinates_lat,
                "lng": p.coordinates_lng,
                "address": p.address_display or "Risk Coordinate"
            },
            "riskScore": p.risk_score,
            "factors": factors or []
        })
    return {"predictions": output_preds}

# --- 5. Manual Despatch Assignment ---
class AssignWorkerRequest(BaseModel):
    reportId: str
    workerId: str

@app.post("/api/assign")
@app.post("/assign")
def assign_worker(req: AssignWorkerRequest, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == req.reportId).first()
    worker = db.query(Worker).filter(Worker.id == req.workerId).first()
    
    if not report or not worker:
        raise HTTPException(status_code=404, detail="Report or worker not found.")
        
    # Update report
    report.status = IssueStatus.assigned
    report.assigned_worker_id = worker.id
    report.updated_at = datetime.datetime.utcnow()
    report.estimated_resolution_time = datetime.datetime.utcnow() + datetime.timedelta(hours=6)
    
    # Update worker
    worker.status = "assigned"
    worker.active_report_id = report.id
    
    db.commit()
    return {"success": True}

# --- 6. Worker Lifecycle actions ---
class WorkerActionRequest(BaseModel):
    reportId: str
    action: str
    afterImageUrl: Optional[str] = None

@app.post("/api/worker-action")
@app.post("/worker-action")
def worker_action(req: WorkerActionRequest, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == req.reportId).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
        
    if req.action == "route":
        report.status = IssueStatus.worker_en_route
        report.updated_at = datetime.datetime.utcnow()
        if report.assigned_worker_id:
            worker = db.query(Worker).filter(Worker.id == report.assigned_worker_id).first()
            if worker:
                worker.status = "on_route"
                
    elif req.action == "resolve":
        report.status = IssueStatus.resolved
        report.after_image_url = req.afterImageUrl or "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=800"
        report.updated_at = datetime.datetime.utcnow()
        
        # Release assigned worker
        if report.assigned_worker_id:
            worker = db.query(Worker).filter(Worker.id == report.assigned_worker_id).first()
            if worker:
                worker.status = "idle"
                worker.active_report_id = None
                
        # Award reward points to reporter
        reporter = db.query(User).filter(User.id == report.reporter_id).first()
        if reporter:
            reward_svc = RewardService()
            reporter.points = reward_svc.add_event_points(reporter.points, "issue_resolved")
            reporter.solved_count += 1
            
            # Badges assessment
            active_badges = reporter.badges
            if isinstance(active_badges, str):
                try:
                    active_badges = json.loads(active_badges)
                except Exception:
                    active_badges = []
            
            new_badges = reward_svc.evaluate_new_badges(reporter.points, active_badges)
            reporter.badges = json.dumps(new_badges)

        # Award points to solving worker
        active_worker = db.query(User).filter(User.role == UserRole.worker).first()
        if active_worker:
            reward_svc = RewardService()
            active_worker.points = reward_svc.add_event_points(active_worker.points, "worker_resolution")
            active_worker.solved_count += 1
            
    db.commit()
    return {"success": True}

# --- 7. Upvoting & Verification ---
class VerifyRequest(BaseModel):
    reportId: str
    userId: str
    voteType: str
    notes: Optional[str] = None

@app.post("/api/verify")
@app.post("/verify")
def verify_issue(req: VerifyRequest, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == req.reportId).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
        
    # Prevent multi-rating
    existing_vote = db.query(VerificationLog).filter(
        VerificationLog.report_id == req.reportId,
        VerificationLog.user_id == req.userId
    ).first()
    if existing_vote:
        raise HTTPException(status_code=400, detail="User has already verified this report.")
        
    vote_val = VoteType.verify if req.voteType == "verify" else VoteType.reject
    new_log = VerificationLog(
        id=f"vote-{uuid.uuid4().hex[:12]}",
        report_id=req.reportId,
        user_id=req.userId,
        vote=vote_val,
        notes=req.notes
    )
    db.add(new_log)
    
    report.votes_count += 1
    report.updated_at = datetime.datetime.utcnow()
    
    # If vote capacity exceeds 3, upgrade to verified status
    if report.votes_count >= 3 and report.status == IssueStatus.submitted:
        report.status = IssueStatus.verified
        
        # Reward verifying participant
        voter = db.query(User).filter(User.id == req.userId).first()
        if voter:
            reward_svc = RewardService()
            voter.points = reward_svc.add_event_points(voter.points, "vote_verification")
            active_badges = voter.badges
            if isinstance(active_badges, str):
                try:
                    active_badges = json.loads(active_badges)
                except Exception:
                    active_badges = []
                    
            if "Verification Squad" not in active_badges:
                active_badges.append("Verification Squad")
                voter.badges = json.dumps(active_badges)
                
    db.commit()
    return {"success": True, "votesCount": report.votes_count}

# --- 8. Create Report Endpoint ---
@app.post("/api/report")
@app.post("/report")
def create_report(req: ReportSubmitRequest, db: Session = Depends(get_db)):
    title_and_desc = f"{req.title} {req.description}".lower()
    
    predicted_category = req.category
    routing_engine = RoutingEngine()
    recommended_dept_name = routing_engine.determine_department(predicted_category.value if hasattr(predicted_category, "value") else str(predicted_category))
    
    # Calculate target SLA constraints
    est_hours = routing_engine.calculate_sla_deadline_hours(recommended_dept_name)
    
    # Automated severity heuristic
    predicted_severity = "medium"
    if "urgent" in title_and_desc or "danger" in title_and_desc or "critical" in title_and_desc:
        predicted_severity = "critical" if "severe" in title_and_desc else "high"
    elif "minor" in title_and_desc or "small" in title_and_desc:
        predicted_severity = "low"
        
    ai_confidence = 94.2
    
    notes_from_ai = "Intelligent hyperlocal routing service active."
    
    # Retrieve assigned department
    dept = db.query(Department).filter(Department.name == recommended_dept_name).first()
    dept_id = dept.id if dept else None
    
    # Run geographic duplicate analysis
    active_reports = db.query(Report).filter(
        Report.category == predicted_category,
        Report.status != IssueStatus.resolved
    ).all()
    
    reports_payload_for_dup_srv = []
    for r in active_reports:
        reports_payload_for_dup_srv.append({
            "id": r.id,
            "category": r.category.value if hasattr(r.category, "value") else str(r.category),
            "status": r.status.value if hasattr(r.status, "value") else str(r.status),
            "coordinates": {"lat": r.coordinates_lat, "lng": r.coordinates_lng}
        })
        
    dup_service = DuplicateService()
    is_duplicate, duplicate_of_id = dup_service.check_duplicate(
        candidate_cat=predicted_category.value if hasattr(predicted_category, "value") else str(predicted_category),
        candidate_lat=req.coordinates.lat,
        candidate_lng=req.coordinates.lng,
        existing_reports=reports_payload_for_dup_srv
    )
    
    if is_duplicate and duplicate_of_id:
        existing_rep = db.query(Report).filter(Report.id == duplicate_of_id).first()
        if existing_rep:
            existing_rep.comments_count += 1
            
    # Save target report
    report_id = f"rep-{uuid.uuid4().hex[:12]}"
    new_report = Report(
        id=report_id,
        title=req.title,
        category=predicted_category,
        description=req.description,
        status=IssueStatus.submitted,
        severity=predicted_severity,
        confidence=ai_confidence,
        department_id=dept_id,
        coordinates_lat=req.coordinates.lat,
        coordinates_lng=req.coordinates.lng,
        address_display=req.coordinates.address or "Street View Location",
        image_url=req.imageUrl,
        reporter_id=req.reporterId,
        reporter_name=req.reporterName,
        votes_count=0,
        comments_count=0,
        is_duplicate=is_duplicate,
        duplicate_of_id=duplicate_of_id,
        estimated_resolution_time=datetime.datetime.utcnow() + datetime.timedelta(hours=est_hours)
    )
    db.add(new_report)
    
    # Reward points to user
    reporter = db.query(User).filter(User.id == req.reporterId).first()
    if reporter:
        reward_svc = RewardService()
        reporter.points = reward_svc.add_event_points(reporter.points, "file_report")
        reporter.reported_count += 1
        
        # Refresh badges eligibility
        active_badges = reporter.badges
        if isinstance(active_badges, str):
            try:
                active_badges = json.loads(active_badges)
            except Exception:
                active_badges = []
        new_badges = reward_svc.evaluate_new_badges(reporter.points, active_badges)
        reporter.badges = json.dumps(new_badges)
        
    db.commit()
    
    return {
        "success": True,
        "report": {
            "id": report_id,
            "title": req.title,
            "category": predicted_category.value if hasattr(predicted_category, "value") else str(predicted_category),
            "description": req.description,
            "status": "submitted",
            "severity": predicted_severity,
            "confidence": ai_confidence,
            "department": recommended_dept_name,
            "coordinates": {
                "lat": req.coordinates.lat,
                "lng": req.coordinates.lng,
                "address": req.coordinates.address or "Street View Location"
            },
            "imageUrl": req.imageUrl,
            "reporterId": req.reporterId,
            "reporterName": req.reporterName,
            "isDuplicate": is_duplicate,
            "duplicateOfId": duplicate_of_id,
            "createdAt": new_report.created_at.isoformat() if new_report.created_at else datetime.datetime.utcnow().isoformat()
        },
        "isDuplicate": is_duplicate,
        "duplicateOfId": duplicate_of_id,
        "aiAnalysis": {
            "predictedCategory": predicted_category.value if hasattr(predicted_category, "value") else str(predicted_category),
            "predictedSeverity": predicted_severity,
            "confidence": ai_confidence,
            "recommendedDepartment": recommended_dept_name,
            "notes": notes_from_ai
        }
    }

# --- 9. Playground Database Resetting ---
@app.post("/api/reset")
@app.post("/reset")
def reset_db(db: Session = Depends(get_db)):
    db.query(VerificationLog).delete()
    db.query(Notification).delete()
    db.query(Worker).delete()
    db.query(Report).delete()
    db.query(Prediction).delete()
    db.query(User).delete()
    db.query(Department).delete()
    db.commit()
    
    # 1. Departments Repopulation
    depts = [
        Department(id="dept-1", name="Roads Department", code="ROAD", admin_name="Chief Eng. Robert Vance", active_workers=4, sla_target_hours=24, resolution_rate=88.0),
        Department(id="dept-2", name="Utility & Water Department", code="WATER", admin_name="Director Linda Chang", active_workers=3, sla_target_hours=12, resolution_rate=94.0),
        Department(id="dept-3", name="Electricity Department", code="ELECT", admin_name="Superintendent Jim Brody", active_workers=2, sla_target_hours=8, resolution_rate=91.0),
        Department(id="dept-4", name="Municipal & Sanitation Corporation", code="MUNI", admin_name="Commissioner David Kim", active_workers=6, sla_target_hours=48, resolution_rate=82.0)
    ]
    db.add_all(depts)
    db.commit()

    # 2. Users Repopulation
    users = [
        User(id="user-1", name="Alex Rivera", email="alex.rivera@community.org", role=UserRole.citizen, points=340, reputation=92, badges=json.dumps(["First Rep", "Pothole Patrol", "Verification Squad"]), solved_count=12, reported_count=15),
        User(id="user-2", name="Sarah Jenkins", email="sarah.j@government.gov", role=UserRole.authority, points=120, reputation=98, badges=json.dumps(["Civic Leader", "SLA Master"]), solved_count=45, reported_count=1),
        User(id="user-3", name="Marcus Cole", email="marcus.c@utilityteam.org", role=UserRole.worker, points=850, reputation=96, badges=json.dumps(["Super Fixer", "Speed Daemon", "Community Hero"]), solved_count=38, reported_count=0),
        User(id="user-4", name="Elena Rostova", email="elena.r@community.org", role=UserRole.moderator, points=620, reputation=95, badges=json.dumps(["Spam Shield", "Elite Verifier"]), solved_count=5, reported_count=8)
    ]
    db.add_all(users)
    db.commit()

    # 3. Reports Repopulation
    reports = [
        Report(
            id="rep-1",
            title="Deep Pothole on Pine & 4th Avenue",
            category=IssueCategory.pothole,
            description="Extremely deep pothole that is damaging car rims. Already caused one flat tire this morning. Needs patch filling immediately.",
            status=IssueStatus.submitted,
            severity="high",
            confidence=96.0,
            department_id="dept-1",
            coordinates_lat=37.7749,
            coordinates_lng=-122.4194,
            address_display="Corner of Pine St and 4th Ave",
            image_url="https://images.unsplash.com/photo-1515162305285-0293e4767cc2?q=80&w=800",
            reporter_id="user-1",
            reporter_name="Alex Rivera",
            votes_count=3,
            comments_count=2,
            estimated_resolution_time=datetime.datetime.utcnow() + datetime.timedelta(hours=20)
        ),
        Report(
            id="rep-2",
            title="Major Main Sewer Line Leakage",
            category=IssueCategory.water_leakage,
            description="Clean water pouring out of a cracked main sidewalk pipe. Creating a massive puddle and flooding surrounding driveways for blocks.",
            status=IssueStatus.assigned,
            severity="critical",
            confidence=98.0,
            department_id="dept-2",
            coordinates_lat=37.7833,
            coordinates_lng=-122.4167,
            address_display="842 Broadway Street",
            image_url="https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800",
            reporter_id="user-4",
            reporter_name="Elena Rostova",
            votes_count=14,
            comments_count=5,
            assigned_worker_id="worker-2",
            estimated_resolution_time=datetime.datetime.utcnow() + datetime.timedelta(hours=4)
        ),
        Report(
            id="rep-3",
            title="Overflowing Street Garbage Cans",
            category=IssueCategory.garbage,
            description="Bags of trash piled up outside the public bin. Stray dogs are scattering trash across the street. Severe smell.",
            status=IssueStatus.resolved,
            severity="medium",
            confidence=95.0,
            department_id="dept-4",
            coordinates_lat=37.7699,
            coordinates_lng=-122.4468,
            address_display="Civic Center Plaza",
            image_url="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?q=80&w=800",
            after_image_url="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800",
            reporter_id="user-1",
            reporter_name="Alex Rivera",
            votes_count=8,
            comments_count=4,
            assigned_worker_id="worker-4",
            estimated_resolution_time=datetime.datetime.utcnow() - datetime.timedelta(hours=12)
        )
    ]
    db.add_all(reports)
    db.commit()

    # 4. Workers Repopulation
    workers = [
        Worker(id="worker-1", name="Dave Miller", department_code="ROAD", status="idle"),
        Worker(id="worker-2", name="Marcus Cole", department_code="WATER", status="assigned", active_report_id="rep-2"),
        Worker(id="worker-3", name="Suresh Patil", department_code="ELECT", status="idle"),
        Worker(id="worker-4", name="Jane Foster", department_code="MUNI", status="idle")
    ]
    db.add_all(workers)
    db.commit()

    # 5. Predictions Repopulation
    preds = [
        Prediction(id="pred-1", category=IssueCategory.pothole, coordinates_lat=37.7812, coordinates_lng=-122.4112, address_display="6th St near Market", risk_score=84, prediction_factors=json.dumps(["Heavy transit traffic", "Age of asphalt > 12 yrs", "Failing drainage foundation", "Recent humidity increase"])),
        Prediction(id="pred-2", category=IssueCategory.water_leakage, coordinates_lat=37.7602, coordinates_lng=-122.4410, address_display="Cole Valley High Pressure Zone", risk_score=78, prediction_factors=json.dumps(["Corrosive soil history", "Operating pressure spike", "Pipe installation year: 1974", "Recent temperature dilation"])),
        Prediction(id="pred-3", category=IssueCategory.garbage, coordinates_lat=37.7715, coordinates_lng=-122.4205, address_display="Mission Street Corridor", risk_score=92, prediction_factors=json.dumps(["Major tourist festival weekend", "High local food waste history", "Reduced weekend truck capacity"])),
        Prediction(id="pred-4", category=IssueCategory.broken_streetlight, coordinates_lat=37.7850, coordinates_lng=-122.4030, address_display="Union Square Alleyways", risk_score=65, prediction_factors=json.dumps(["Failing capacitor series line", "Recent storm voltage surges", "Maintenance log overdue by 130 days"]))
    ]
    db.add_all(preds)
    db.commit()
    
    return {"success": True}

# =======================================================================
# 4. MICROSERVICE LAUNCHER CONSOLE Direct CLI Binding
# =======================================================================

if __name__ == "__main__":
    import uvicorn
    # Bind to standard port 3001 if uvicorn is used standalone, leaving Node ingress proxy to handle routing and bundling
    uvicorn.run("main:app", host="0.0.0.0", port=3001, reload=True)
