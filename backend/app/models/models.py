from datetime import datetime
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from ..core.database import Base

class Laboratory(Base):
    __tablename__='laboratories'
    id:Mapped[int]=mapped_column(primary_key=True)
    name:Mapped[str]=mapped_column(String(200))
    address:Mapped[str|None]=mapped_column(Text,nullable=True)
    accreditation_number:Mapped[str|None]=mapped_column(String(100),nullable=True)

class User(Base):
    __tablename__='users'
    id:Mapped[int]=mapped_column(primary_key=True)
    email:Mapped[str]=mapped_column(String(255),unique=True,index=True)
    name:Mapped[str]=mapped_column(String(200))
    password_hash:Mapped[str]=mapped_column(String(255))
    role:Mapped[str]=mapped_column(String(30))
    active:Mapped[bool]=mapped_column(Boolean,default=True)

class Instrument(Base):
    __tablename__='instruments'
    id:Mapped[int]=mapped_column(primary_key=True)
    instrument_id:Mapped[str]=mapped_column(String(50),unique=True,index=True)
    manufacturer:Mapped[str]=mapped_column(String(200))
    model:Mapped[str]=mapped_column(String(200))
    serial_number:Mapped[str]=mapped_column(String(200),unique=True,index=True)
    instrument_type:Mapped[str]=mapped_column(String(100))
    accuracy_class:Mapped[str]=mapped_column(String(10))
    max_capacity:Mapped[float]=mapped_column(Float)
    min_capacity:Mapped[float]=mapped_column(Float)
    verification_e:Mapped[float]=mapped_column(Float)
    actual_d:Mapped[float|None]=mapped_column(Float,nullable=True)
    applicant_name:Mapped[str|None]=mapped_column(String(200),nullable=True)
    status:Mapped[str]=mapped_column(String(30),default='Active')
    created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)

class TestSession(Base):
    __tablename__='test_sessions'
    id:Mapped[int]=mapped_column(primary_key=True)
    session_id:Mapped[str]=mapped_column(String(50),unique=True,index=True)
    instrument_id:Mapped[int]=mapped_column(ForeignKey('instruments.id'))
    status:Mapped[str]=mapped_column(String(30),default='In progress')
    created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)

class TestObservation(Base):
    __tablename__='test_observations'
    id:Mapped[int]=mapped_column(primary_key=True)
    session_id:Mapped[int]=mapped_column(ForeignKey('test_sessions.id'))
    test_module:Mapped[str]=mapped_column(String(100))
    sequence:Mapped[int]=mapped_column(Integer)
    load_value:Mapped[float|None]=mapped_column(Float,nullable=True)
    indication:Mapped[float|None]=mapped_column(Float,nullable=True)
    reference_value:Mapped[float|None]=mapped_column(Float,nullable=True)

class TestResult(Base):
    __tablename__='test_results'
    id:Mapped[int]=mapped_column(primary_key=True)
    session_id:Mapped[int]=mapped_column(ForeignKey('test_sessions.id'))
    test_module:Mapped[str]=mapped_column(String(100))
    status:Mapped[str]=mapped_column(String(30),default='NOT_EVALUATED')
    explanation:Mapped[str]=mapped_column(Text)
    rule_version:Mapped[str]=mapped_column(String(100),default='DEMO_UNVERIFIED')

class CalculationRuleVersion(Base):
    __tablename__='calculation_rule_versions'
    id:Mapped[int]=mapped_column(primary_key=True)
    code:Mapped[str]=mapped_column(String(100),unique=True)
    edition:Mapped[str]=mapped_column(String(100))
    verified:Mapped[bool]=mapped_column(Boolean,default=False)

class Report(Base):
    __tablename__='reports'
    id:Mapped[int]=mapped_column(primary_key=True)
    report_id:Mapped[str]=mapped_column(String(50),unique=True,index=True)
    session_id:Mapped[int]=mapped_column(ForeignKey('test_sessions.id'))
    file_path:Mapped[str|None]=mapped_column(Text,nullable=True)
    is_demo:Mapped[bool]=mapped_column(Boolean,default=True)
    approval_status:Mapped[str]=mapped_column(String(30),default='Draft')
    created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)

class ReportApproval(Base):
    __tablename__='report_approvals'
    id:Mapped[int]=mapped_column(primary_key=True)
    report_id:Mapped[int]=mapped_column(ForeignKey('reports.id'))
    user_id:Mapped[int|None]=mapped_column(ForeignKey('users.id'),nullable=True)
    decision:Mapped[str]=mapped_column(String(30))
    comments:Mapped[str|None]=mapped_column(Text,nullable=True)
    created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)

class AuditLog(Base):
    __tablename__='audit_logs'
    id:Mapped[int]=mapped_column(primary_key=True)
    user_email:Mapped[str|None]=mapped_column(String(255),nullable=True)
    action:Mapped[str]=mapped_column(String(100))
    affected_record:Mapped[str]=mapped_column(String(100))
    change_details:Mapped[str|None]=mapped_column(Text,nullable=True)
    created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
