from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session
import pandas as pd
from pathlib import Path
from io import BytesIO

from .core.config import settings
from .core.database import Base, engine, get_db, SessionLocal
from .core.security import create_token, hash_password, verify_password, get_current_user, require_role
from .models import models as m
from .schemas.schemas import LoginRequest, InstrumentCreate, TestSessionCreate, ObservationCreate, CalculationRequest
from .calculations.demo_engine import DemonstrationCalculation
from .services.report_service import ReportService

app=FastAPI(title='WeighSure API',version='1.0.0',description='SAMPLE demonstration NAWI testing API; OIML compliance rules are not verified.')
app.add_middleware(CORSMiddleware,allow_origins=[x.strip() for x in settings.cors_origins.split(',')],allow_credentials=True,allow_methods=['*'],allow_headers=['*'])

DEMO_USERS={
 'tester@weighsure.local':('A. Sharma','Tester','demo123'),
 'reviewer@weighsure.local':('Priya Rao','Reviewer','demo123'),
 'approver@weighsure.local':('V. Menon','Approver','demo123'),
 'admin@weighsure.local':('Lab Administrator','Administrator','demo123')}

@app.on_event('startup')
def startup():
    Base.metadata.create_all(bind=engine)
    db=SessionLocal()
    try:
        if db.scalar(select(m.User).limit(1)) is None:
            for email,(name,role,password) in DEMO_USERS.items(): db.add(m.User(email=email,name=name,password_hash=hash_password(password),role=role,active=True))
            db.commit()
        if db.scalar(select(m.Instrument).limit(1)) is None:
            db.add(m.Instrument(instrument_id='INS-DEMO-001',manufacturer='Demo Manufacturer',model='DEMO-100',serial_number='DEMO-SERIAL-001',instrument_type='Bench scale',accuracy_class='III',max_capacity=600,min_capacity=.02,verification_e=.002,applicant_name='Demonstration Applicant',status='Active'))
            db.commit()
    finally: db.close()

@app.get('/api/health')
def health(): return {'status':'ok','mode':settings.app_env,'demo':True,'oiml_verified':False}

@app.post('/api/auth/login')
def login(req:LoginRequest,db:Session=Depends(get_db)):
    user=db.scalar(select(m.User).where(m.User.email==req.email))
    if user:
        if not verify_password(req.password,user.password_hash): raise HTTPException(401,'Invalid credentials')
        if not user.active: raise HTTPException(403,'Account inactive')
    elif req.email in DEMO_USERS:
        name,role,_=DEMO_USERS[req.email]
        if req.password!='demo123': raise HTTPException(401,'Invalid credentials')
        user={'email':req.email,'name':name,'role':role}
    else: raise HTTPException(401,'Invalid credentials')
    token=create_token(req.email,user.role)
    return {'access_token':token,'token_type':'bearer','user':{'name':getattr(user,'name',user['name']),'email':req.email,'role':getattr(user,'role',user['role'])}}

@app.get('/api/users')
def users(db:Session=Depends(get_db),_:dict=Depends(require_role('Administrator'))):
    return [{'id':u.id,'name':u.name,'email':u.email,'role':u.role,'active':u.active} for u in db.scalars(select(m.User)).all()]

@app.post('/api/users')
def add_user(payload:dict,db:Session=Depends(get_db),_:dict=Depends(require_role('Administrator'))):
    if db.scalar(select(m.User).where(m.User.email==payload['email'])): raise HTTPException(409,'Email already exists')
    u=m.User(email=payload['email'],name=payload['name'],password_hash=hash_password(payload.get('password','demo123')),role=payload['role'],active=payload.get('active',True)); db.add(u); db.commit(); db.refresh(u)
    db.add(m.AuditLog(user_email=payload.get('actor','admin@weighsure.local'),action='Created',affected_record=f'user:{u.id}',change_details='User account created')); db.commit()
    return {'id':u.id,'email':u.email,'role':u.role}

@app.get('/api/laboratories')
def labs(db:Session=Depends(get_db),_:dict=Depends(get_current_user)): return [{'id':x.id,'name':x.name,'address':x.address,'accreditation_number':x.accreditation_number} for x in db.scalars(select(m.Laboratory)).all()]

@app.get('/api/instruments')
def instruments(page:int=Query(1,ge=1),limit:int=Query(20,ge=1,le=100),search:str='',db:Session=Depends(get_db),_:dict=Depends(get_current_user)):
    q=select(m.Instrument)
    if search:
        pattern=f'%{search.lower()}%'; q=q.where((m.Instrument.manufacturer.ilike(pattern))|(m.Instrument.model.ilike(pattern))|(m.Instrument.serial_number.ilike(pattern)))
    rows=db.scalars(q.offset((page-1)*limit).limit(limit)).all()
    return {'items':[{'id':x.id,'instrument_id':x.instrument_id,'manufacturer':x.manufacturer,'model':x.model,'serial_number':x.serial_number,'accuracy_class':x.accuracy_class,'status':x.status} for x in rows],'page':page,'limit':limit}

@app.post('/api/instruments')
def create_instrument(payload:InstrumentCreate,db:Session=Depends(get_db),user:dict=Depends(require_role('Tester','Administrator'))):
    if db.scalar(select(m.Instrument).where(m.Instrument.serial_number==payload.serial_number)): raise HTTPException(409,'Serial number already exists')
    count=db.scalar(select(__import__('sqlalchemy').func.count(m.Instrument.id))) or 0
    instrument=m.Instrument(instrument_id=f'INS-2026-{count+1:04d}',manufacturer=payload.manufacturer,model=payload.model,serial_number=payload.serial_number,instrument_type=payload.instrument_type,accuracy_class=payload.accuracy_class,max_capacity=payload.max_capacity,min_capacity=payload.min_capacity,verification_e=payload.verification_e,actual_d=payload.actual_d,applicant_name=payload.applicant_name)
    db.add(instrument); db.commit(); db.refresh(instrument)
    db.add(m.AuditLog(user_email=user['email'],action='Instrument created',affected_record=instrument.instrument_id,change_details='Registered NAWI record')); db.commit()
    return {'id':instrument.id,'instrument_id':instrument.instrument_id}

@app.get('/api/instruments/{instrument_id}')
def instrument_detail(instrument_id:int,db:Session=Depends(get_db),_:dict=Depends(get_current_user)):
    x=db.get(m.Instrument,instrument_id)
    if not x: raise HTTPException(404,'Instrument not found')
    return {'id':x.id,'instrument_id':x.instrument_id,'manufacturer':x.manufacturer,'model':x.model,'serial_number':x.serial_number,'instrument_type':x.instrument_type,'accuracy_class':x.accuracy_class,'max_capacity':x.max_capacity,'min_capacity':x.min_capacity,'verification_e':x.verification_e,'actual_d':x.actual_d,'applicant_name':x.applicant_name,'status':x.status}

@app.get('/api/test-sessions')
def sessions(db:Session=Depends(get_db),_:dict=Depends(get_current_user)): return [{'id':x.id,'session_id':x.session_id,'instrument_id':x.instrument_id,'status':x.status,'created_at':x.created_at.isoformat()} for x in db.scalars(select(m.TestSession)).all()]

@app.post('/api/test-sessions')
def create_session(payload:TestSessionCreate,db:Session=Depends(get_db),user:dict=Depends(require_role('Tester','Administrator'))):
    if not db.get(m.Instrument,payload.instrument_id): raise HTTPException(404,'Instrument not found')
    count=db.scalar(select(__import__('sqlalchemy').func.count(m.TestSession.id))) or 0
    s=m.TestSession(session_id=f'TS-2026-{1843+count}',instrument_id=payload.instrument_id)
    db.add(s); db.commit(); db.refresh(s)
    db.add(m.AuditLog(user_email=user['email'],action='Test session created',affected_record=s.session_id,change_details='Created demonstration test session')); db.commit()
    return {'id':s.id,'session_id':s.session_id,'status':s.status}

@app.post('/api/test-observations')
def observations(payload:ObservationCreate,session_id:int=Query(...),db:Session=Depends(get_db),user:dict=Depends(require_role('Tester','Administrator'))):
    if not db.get(m.TestSession,session_id): raise HTTPException(404,'Test session not found')
    o=m.TestObservation(session_id=session_id,test_module=payload.test_module,sequence=payload.sequence,load_value=payload.load_value,indication=payload.indication,reference_value=payload.reference_value)
    db.add(o); db.commit(); db.refresh(o)
    db.add(m.AuditLog(user_email=user['email'],action='Observations saved',affected_record=f'session:{session_id}',change_details=f'Test module {payload.test_module}')); db.commit()
    return {'id':o.id,'status':'saved'}

@app.post('/api/calculations')
def calculate(payload:CalculationRequest,user:dict=Depends(get_current_user)): return DemonstrationCalculation().calculate(payload.observations)

@app.post('/api/import/preview')
async def import_preview(file:UploadFile=File(...),_:dict=Depends(get_current_user)):
    if not file.filename.lower().endswith(('.csv','.xlsx')): raise HTTPException(400,'Only CSV or XLSX files are supported')
    data=await file.read()
    try:
        df=pd.read_csv(BytesIO(data)) if file.filename.lower().endswith('.csv') else pd.read_excel(BytesIO(data),engine='openpyxl')
    except Exception as exc: raise HTTPException(400,f'Unable to parse file: {exc}')
    required={'load_value','indication','reference_value'}
    missing=sorted(required-set(c.lower().strip().replace(' ','_') for c in df.columns))
    if missing: raise HTTPException(422,detail={'message':'Missing required columns','missing':missing})
    df.columns=[c.lower().strip().replace(' ','_') for c in df.columns]
    bad=[str(i+2) for i,v in df[['indication','reference_value']].stack().items() if pd.isna(v)]
    if bad: raise HTTPException(422,detail={'message':'Missing numeric values','rows':bad})
    return {'columns':list(df.columns),'rows':df.head(20).where(pd.notna(df),None).to_dict(orient='records'),'row_count':len(df)}

@app.post('/api/reports/generate')
def generate_report(payload:dict,db:Session=Depends(get_db),user:dict=Depends(require_role('Reviewer','Approver','Administrator'))):
    session=db.get(m.TestSession,payload['session_id']) if payload.get('session_id') else db.scalar(select(m.TestSession).limit(1))
    if not session: raise HTTPException(404,'Test session not found')
    count=db.scalar(select(__import__('sqlalchemy').func.count(m.Report.id))) or 0
    report_id=f'WS-DEMO-{count+184:04d}'
    instrument=db.get(m.Instrument,session.instrument_id)
    service=ReportService(); file_path=service.generate(report_id,{'manufacturer':instrument.manufacturer,'model':instrument.model,'serial_number':instrument.serial_number,'accuracy_class':instrument.accuracy_class},settings.reports_dir)
    r=m.Report(report_id=report_id,session_id=session.id,file_path=file_path,is_demo=True,approval_status='Draft'); db.add(r); db.commit(); db.refresh(r)
    db.add(m.AuditLog(user_email=user['email'],action='Report generated',affected_record=report_id,change_details='SAMPLE PDF generated')); db.commit()
    return {'report_id':report_id,'download_url':f'/api/reports/{report_id}/pdf','is_demo':True}

@app.get('/api/reports')
def report_history(db:Session=Depends(get_db),_:dict=Depends(get_current_user)): return [{'id':x.report_id,'approval_status':x.approval_status,'is_demo':x.is_demo,'issue_date':x.created_at.isoformat(),'file_path':x.file_path} for x in db.scalars(select(m.Report)).all()]

@app.get('/api/reports/{report_id}/pdf')
def download_report(report_id:str,db:Session=Depends(get_db)):
    r=db.scalar(select(m.Report).where(m.Report.report_id==report_id))
    if r and r.file_path and Path(r.file_path).exists(): return FileResponse(r.file_path,media_type='application/pdf',filename=f'{report_id}.pdf')
    service=ReportService(); path=service.generate(report_id,{'manufacturer':'Demo Manufacturer','model':'DEMO-100','serial_number':'DEMO-SERIAL-001','accuracy_class':'III'},settings.reports_dir)
    return FileResponse(path,media_type='application/pdf',filename=f'{report_id}.pdf')

@app.get('/api/verify/{report_id}')
def verify_report(report_id:str,db:Session=Depends(get_db)):
    r=db.scalar(select(m.Report).where(m.Report.report_id==report_id))
    if not r: raise HTTPException(404,'Report not found')
    session=db.get(m.TestSession,r.session_id); instrument=db.get(m.Instrument,session.instrument_id)
    return {'report_id':r.report_id,'issue_date':r.created_at.isoformat(),'instrument_id':instrument.instrument_id,'manufacturer':instrument.manufacturer,'model':instrument.model,'approval_status':r.approval_status,'is_demo':r.is_demo,'official_verification':False}

@app.post('/api/reports/{report_id}/review')
def review_report(report_id:str,payload:dict,db:Session=Depends(get_db),user:dict=Depends(require_role('Reviewer','Administrator'))):
    r=db.scalar(select(m.Report).where(m.Report.report_id==report_id));
    if not r: raise HTTPException(404,'Report not found')
    r.approval_status='Submitted'; db.commit(); db.add(m.AuditLog(user_email=user['email'],action='Report reviewed',affected_record=report_id,change_details=payload.get('comments','Reviewed for completeness'))); db.commit(); return {'status':'submitted'}

@app.post('/api/reports/{report_id}/approval')
def approve_report(report_id:str,payload:dict,db:Session=Depends(get_db),user:dict=Depends(require_role('Approver','Administrator'))):
    r=db.scalar(select(m.Report).where(m.Report.report_id==report_id));
    if not r: raise HTTPException(404,'Report not found')
    decision=payload.get('decision','Rejected');
    if decision not in ('Approved','Rejected'): raise HTTPException(422,'Decision must be Approved or Rejected')
    r.approval_status=decision; db.commit(); db.add(m.AuditLog(user_email=user['email'],action=f'Report {decision.lower()}',affected_record=report_id,change_details=payload.get('comments',''))); db.commit(); return {'status':decision}

@app.get('/api/audit')
def audit(db:Session=Depends(get_db),_:dict=Depends(get_current_user)): return [{'id':x.id,'user_email':x.user_email,'action':x.action,'affected_record':x.affected_record,'change_details':x.change_details,'created_at':x.created_at.isoformat()} for x in db.scalars(select(m.AuditLog).order_by(m.AuditLog.created_at.desc())).all()]
