# =======================================================================
# MODULE: FASTAPI DATA MODELS & ORM REFRESH
# File: /backend/models.py
# =======================================================================

import enum
import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, EmailStr
from sqlalchemy import (
    String, Integer, Float, Boolean, ForeignKey, DateTime, Enum, text, ARRAY, Text
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

# =======================================================================
# 1. SQLALCHEMY ORM SYSTEM (Declarative Base v2.0)
# =======================================================================

class Base(DeclarativeBase):
    """Abstract declarative base for community hero system schema"""
    pass

# --- TYPE ENUMERATIONS MATCHING POSTGRESQL GLOBAL INJECTIONS ---

class IssueStatus(str, enum.Enum):
    submitted = "submitted"
    verified = "verified"
    assigned = "assigned"
    worker_en_route = "worker_en_route"
    resolved = "resolved"

class IssueCategory(str, enum.Enum):
    pothole = "Pothole"
    garbage = "Garbage"
    water_leakage = "Water Leakage"
    broken_streetlight = "Broken Streetlight"
    drainage_blockage = "Drainage Blockage"
    public_damage = "Public Damage"

class UserRole(str, enum.Enum):
    citizen = "citizen"
    authority = "authority"
    worker = "worker"
    moderator = "moderator"

class VoteType(str, enum.Enum):
    verify = "verify"
    reject = "reject"


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    code: Mapped[str] = mapped_column(String(10), nullable=False, unique=True)
    admin_name: Mapped[str] = mapped_column(String(100), nullable=False)
    active_workers: Mapped[int] = mapped_column(Integer, default=0)
    sla_target_hours: Mapped[int] = mapped_column(Integer, nullable=False)
    resolution_rate: Mapped[float] = mapped_column(Float, default=100.0)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationships
    reports: Mapped[List["Report"]] = relationship(
        "Report", back_populates="department", foreign_keys="[Report.department_id]"
    )


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(150), nullable=False, unique=True)
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.citizen)
    points: Mapped[int] = mapped_column(Integer, default=0)
    reputation: Mapped[int] = mapped_column(Integer, default=100)
    badges: Mapped[List[str]] = mapped_column(ARRAY(String), server_default=text("'{}'"))
    solved_count: Mapped[int] = mapped_column(Integer, default=0)
    reported_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationships
    reports: Mapped[List["Report"]] = relationship(
        "Report", back_populates="reporter", foreign_keys="[Report.reporter_id]"
    )
    votes: Mapped[List["VerificationLog"]] = relationship(
        "VerificationLog", back_populates="user"
    )
    notifications: Mapped[List["Notification"]] = relationship(
        "Notification", back_populates="user"
    )


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    category: Mapped[IssueCategory] = mapped_column(Enum(IssueCategory), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[IssueStatus] = mapped_column(Enum(IssueStatus), default=IssueStatus.submitted)
    severity: Mapped[str] = mapped_column(String(20), nullable=True)  # low, medium, high, critical
    confidence: Mapped[float] = mapped_column(Float, default=0.0)
    department_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("departments.id"))
    coordinates_lat: Mapped[float] = mapped_column(Float, nullable=False)
    coordinates_lng: Mapped[float] = mapped_column(Float, nullable=False)
    address_display: Mapped[Optional[str]] = mapped_column(String(200))
    image_url: Mapped[str] = mapped_column(String, nullable=False)
    after_image_url: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    reporter_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id", ondelete="SET NULL"))
    reporter_name: Mapped[str] = mapped_column(String(100), nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"), onupdate=text("CURRENT_TIMESTAMP")
    )
    votes_count: Mapped[int] = mapped_column(Integer, default=0)
    comments_count: Mapped[int] = mapped_column(Integer, default=0)
    is_duplicate: Mapped[bool] = mapped_column(Boolean, default=False)
    duplicate_of_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("reports.id", ondelete="SET NULL"), nullable=True)
    assigned_worker_id: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    estimated_resolution_time: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    department: Mapped[Optional[Department]] = relationship("Department", back_populates="reports")
    reporter: Mapped[Optional[User]] = relationship("User", back_populates="reports", foreign_keys=[reporter_id])
    verification_votes: Mapped[List["VerificationLog"]] = relationship("VerificationLog", back_populates="report", foreign_keys="[VerificationLog.report_id]")
    workers_assigned: Mapped[List["Worker"]] = relationship("Worker", back_populates="active_report", foreign_keys="[Worker.active_report_id]")


class Worker(Base):
    __tablename__ = "workers"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    department_code: Mapped[str] = mapped_column(String(10), ForeignKey("departments.code"))
    status: Mapped[str] = mapped_column(String(20), default="idle")  # idle, assigned, on_route, busy
    active_report_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("reports.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    active_report: Mapped[Optional[Report]] = relationship("Report", back_populates="workers_assigned", foreign_keys=[active_report_id])


class VerificationLog(Base):
    __tablename__ = "verification_log"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    report_id: Mapped[str] = mapped_column(String(50), ForeignKey("reports.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    vote: Mapped[VoteType] = mapped_column(Enum(VoteType), nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationships
    report: Mapped[Report] = relationship("Report", back_populates="verification_votes", foreign_keys=[report_id])
    user: Mapped[User] = relationship("User", back_populates="votes", foreign_keys=[user_id])


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    user_id: Mapped[str] = mapped_column(String(50), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )

    # Relationships
    user: Mapped[User] = relationship("User", back_populates="notifications", foreign_keys=[user_id])


class Prediction(Base):
    __tablename__ = "predictions"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    category: Mapped[IssueCategory] = mapped_column(Enum(IssueCategory), nullable=False)
    coordinates_lat: Mapped[float] = mapped_column(Float, nullable=False)
    coordinates_lng: Mapped[float] = mapped_column(Float, nullable=False)
    address_display: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    risk_score: Mapped[int] = mapped_column(Integer, default=0)
    prediction_factors: Mapped[List[str]] = mapped_column(ARRAY(String), server_default=text("'{}'"))
    created_at: Mapped[datetime.datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP")
    )


# =======================================================================
# 2. FASTAPI PYDANTIC SCHEMAS (Validated JSON Handling - v2.0 Compliant)
# =======================================================================

class CoordinatesModel(BaseModel):
    lat: float = Field(..., description="Latitude coordinate", ge=-90.0, le=90.0)
    lng: float = Field(..., description="Longitude coordinate", ge=-180.0, le=180.0)
    address: Optional[str] = Field(None, description="Physical visual address or landmark label")

class DepartmentBase(BaseModel):
    id: str
    name: str
    code: str
    admin_name: str
    sla_target_hours: int

class UserBase(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: UserRole
    points: int = 0
    reputation: int = 100
    badges: List[str] = []

class ReportSubmitRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    category: IssueCategory = Field(..., description="Target category of the civic warning")
    description: str = Field(..., min_length=10)
    coordinates: CoordinatesModel
    imageUrl: str = Field(..., description="Uploaded live evidence screenshot URL")
    reporterId: str = Field(..., description="Id of reporting user")
    reporterName: str = Field(..., description="Display name of reporting user")

class ReportResponse(BaseModel):
    id: str
    title: str
    category: IssueCategory
    description: str
    status: IssueStatus
    severity: str
    confidence: float
    department_id: Optional[str] = None
    coordinates_lat: float
    coordinates_lng: float
    address_display: Optional[str] = None
    image_url: str
    after_image_url: Optional[str] = None
    reporter_id: Optional[str] = None
    reporter_name: str
    votes_count: int
    comments_count: int
    is_duplicate: bool
    duplicate_of_id: Optional[str] = None
    assigned_worker_id: Optional[str] = None
    estimated_resolution_time: Optional[datetime.datetime] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class VerificationVoteRequest(BaseModel):
    reportId: str = Field(..., description="Reference ID of the active report")
    userId: str = Field(..., description="Voting citizen or moderator ID")
    vote: VoteType = Field(..., description="Action verification decision")
    notes: Optional[str] = Field(None, description="Audit logs description context")

class WorkerBase(BaseModel):
    id: str
    name: str
    department_code: str
    status: str
    active_report_id: Optional[str] = None

    class Config:
        from_attributes = True

class PredictionBase(BaseModel):
    id: str
    category: IssueCategory
    coordinates_lat: float
    coordinates_lng: float
    risk_score: int
    prediction_factors: List[str]
    address_display: Optional[str] = None

    class Config:
        from_attributes = True
