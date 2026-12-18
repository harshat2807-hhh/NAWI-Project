import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { Scale, LayoutDashboard, ClipboardCheck, Package, FlaskConical, FileText, History, ShieldCheck, Upload, Users, Settings, LogOut, Bell, Search, Plus, Eye, Download, CheckCircle2, XCircle, Clock3, Menu, X, ChevronRight, Building2, AlertTriangle } from 'lucide-react';

const AuthContext = createContext(null);
const demoUsers = {
  'tester@weighsure.local': { name: 'A. Sharma', role: 'Tester' },
  'reviewer@weighsure.local': { name: 'Priya Rao', role: 'Reviewer' },
  'approver@weighsure.local': { name: 'V. Menon', role: 'Approver' },
  'admin@weighsure.local': { name: 'Lab Administrator', role: 'Administrator' }
};

function useAuth(){ return useContext(AuthContext); }
const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const currency = (n) => new Intl.NumberFormat('en-IN').format(n);

function Brand({compact=false}) { return <div className="brand"><div className="brand-mark"><Scale size={22}/></div><div><b>WeighSure</b>{!compact && <small>NAWI Testing & Compliance</small>}</div></div>; }

function Login(){
  const {login} = useAuth(); const nav=useNavigate();
  const [email,setEmail]=useState('tester@weighsure.local'); const [password,setPassword]=useState('demo123');
  const [show,setShow]=useState(false); const [loading,setLoading]=useState(false); const [error,setError]=useState('');
  const submit=async(e)=>{
    e.preventDefault();
    setError('');

    const normalizedEmail=email.trim().toLowerCase();
    if(!normalizedEmail||password.length<6){
      setError('Enter a valid email and password (minimum 6 characters).');
      return;
    }

    const demoUser=demoUsers[normalizedEmail];
    if(demoUser && password==='demo123'){
      login({...demoUser,email:normalizedEmail},'demo-token');
      nav('/dashboard',{replace:true});
      return;
    }

    setLoading(true);
    try {
      const res=await fetch(`${apiUrl}/api/auth/login`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:normalizedEmail,password})
      });

      if(!res.ok){
        let message='Invalid email or password.';
        try{
          const body=await res.json();
          if(body?.detail) message=typeof body.detail==='string'?body.detail:'Login failed.';
        }catch{}
        throw new Error(message);
      }

      const data=await res.json();
      if(!data.access_token||!data.user){ throw new Error('Login response was incomplete. Please try again.'); }
      login({...data.user,email:normalizedEmail},data.access_token);
      nav('/dashboard',{replace:true});
    }catch(err){
      setError(err instanceof TypeError?'Backend unavailable. Use a demo account and demo123.':(err instanceof Error?err.message:'Unable to sign in. Please try again.'));
    }finally{
      setLoading(false);
    }
  };
  return <div className="login-page"><section className="login-visual"><Brand/><div className="login-hero"><div className="hero-seal"><Scale size={44}/></div><h1>Precision in every<br/>measurement.</h1><p>Smart NAWI testing and automated compliance records for legal metrology laboratories.</p><div className="project-chip">SIH26035 <span>•</span> Ministry of Consumer Affairs</div></div></section><main className="login-form-wrap"><form className="login-card" onSubmit={submit}><div className="login-heading"><p>LABORATORY PORTAL</p><h2>Welcome back</h2><span>Sign in to continue to WeighSure</span></div>{error&&<div className="alert error"><AlertTriangle size={16}/>{error}</div>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@laboratory.gov.in"/></label><label>Password<div className="password-input"><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••"/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div></label><button className="primary full" disabled={loading}>{loading?'Signing in...':'Sign in'}</button><div className="demo-box"><b>Demo login mode</b><div className="demo-users"><button type="button" onClick={()=>setEmail('tester@weighsure.local')}>Tester</button><button type="button" onClick={()=>setEmail('reviewer@weighsure.local')}>Reviewer</button><button type="button" onClick={()=>setEmail('approver@weighsure.local')}>Approver</button><button type="button" onClick={()=>setEmail('admin@weighsure.local')}>Admin</button></div><small>Password for all demo accounts: <b>demo123</b></small></div></form></main></div>
}

function Layout(){
 const {user,logout}=useAuth(); const [open,setOpen]=useState(false);
 const nav=[['dashboard','Dashboard',LayoutDashboard],['instruments','Instruments',Package],['test-sessions','Test Sessions',FlaskConical],['results','Results',ClipboardCheck],['reports','Reports',FileText],['verify','QR Verification',ShieldCheck],['import','Data Import',Upload],['audit','Audit Trail',History],['users','User Management',Users],['settings','Settings',Settings]];
 return <div className="app-shell"><aside className={open?'sidebar open':'sidebar'}><Brand/><button className="close-menu" onClick={()=>setOpen(false)}><X/></button><nav>{nav.map(([p,label,I])=><NavLink key={p} to={`/${p}`} onClick={()=>setOpen(false)}><I size={18}/><span>{label}</span></NavLink>)}</nav><div className="lab-status"><div className="status-dot"></div><div><b>Demo Laboratory</b><small>Not for legal use</small></div></div></aside><div className="main-area"><header><button className="menu-btn" onClick={()=>setOpen(true)}><Menu/></button><HeaderActions/><div className="user-menu"><div className="avatar">{user.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</div><div><b>{user.name}</b><small>{user.role}</small></div></div><button className="icon-btn" title="Logout" onClick={logout}><LogOut size={18}/></button></header><main className="content"><Routes><Route path="dashboard" element={<Dashboard/>}/><Route path="instruments" element={<Instruments/>}/><Route path="instruments/new" element={<InstrumentForm/>}/><Route path="instruments/:id" element={<InstrumentForm/>}/><Route path="tests" element={<Tests/>}/><Route path="tests/new" element={<NewTestSession/>}/><Route path="tests/:id" element={<TestDetail/>}/><Route path="test-sessions" element={<Tests/>}/><Route path="test-sessions/new" element={<NewTestSession/>}/><Route path="test-sessions/:id" element={<TestDetail/>}/><Route path="results" element={<Results/>}/><Route path="reports" element={<Reports/>}/><Route path="verify" element={<Verify/>}/><Route path="import" element={<ImportData/>}/><Route path="audit" element={<Audit/>}/><Route path="users" element={<UsersPage/>}/><Route path="settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="dashboard"/>}/></Routes></main></div></div>
}

function PageHeader({title,subtitle,action}){return <div className="page-header"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}

function Stat({label,value,icon:I,color,detail}){return <div className="stat-card"><div className="stat-icon" style={{background:color+'18',color}}><I size={20}/></div><div><p>{label}</p><h3>{value}</h3>{detail&&<small>{detail}</small>}</div></div>}

function Dashboard(){const navigate=useNavigate();return <><PageHeader title="Dashboard" subtitle="Monday, 17 December 2026" action={<button className="primary" onClick={()=>navigate('/instruments/new')}><Plus size={17}/> Register instrument</button>}/><div className="stats-grid"><Stat label="Registered instruments" value="24" icon={Package} color="#143c69"/><Stat label="Tests completed" value="18" icon={CheckCircle2} color="#15988d"/><Stat label="Tests in progress" value="6" icon={Clock3} color="#d49a28"/><Stat label="Passed tests" value="14" icon={ShieldCheck} color="#15988d"/><Stat label="Failed tests" value="4" icon={XCircle} color="#d45b63"/><Stat label="Awaiting approval" value="5" icon={ClipboardCheck} color="#7b66a8"/></div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Monthly test activity</h3><p>Completed test sessions</p></div><select><option>Last 6 months</option></select></div><div className="bar-chart">{[58,72,48,82,68,92].map((h,i)=><div key={i}><span style={{height:h+'%'}}/><small>{['Jul','Aug','Sep','Oct','Nov','Dec'][i]}</small></div>)}</div></section><section className="panel"><div className="panel-head"><div><h3>Pass / Fail distribution</h3><p>18 completed tests</p></div></div><div className="donut-wrap"><div className="donut"><div><b>78%</b><small>Passed</small></div></div><div className="legend"><span><i className="passed"/>Passed <b>14</b></span><span><i className="failed"/>Failed <b>4</b></span></div></div></section></div><div className="dashboard-grid lower"><section className="panel"><div className="panel-head"><h3>Recent testing activity</h3><button className="text-btn" onClick={()=>navigate('/test-sessions')}>View all <ChevronRight size={15}/></button></div><ActivityTable/></section><section className="panel quick"><div className="panel-head"><h3>Quick actions</h3></div><button onClick={()=>navigate('/instruments/new')}><Package/><span><b>Register instrument</b><small>Add a new NAWI record</small></span><ChevronRight/></button><button onClick={()=>navigate('/tests')}><FlaskConical/><span><b>Create test session</b><small>Start laboratory observations</small></span><ChevronRight/></button><button onClick={()=>navigate('/import')}><Upload/><span><b>Import readings</b><small>Upload CSV or Excel file</small></span><ChevronRight/></button></section></div></>
}

function ActivityTable(){const rows=[['TS-2026-1842','Mettler Toledo','BBA242','Weighing performance','In progress'],['TS-2026-1841','Essae','DS-852','Repeatability','Completed'],['TS-2026-1840','Weigh India','WI-300','Eccentricity','Completed'],['TS-2026-1839','A&D','GF-1200','Temperature effect','Review']];return <table><thead><tr><th>Session</th><th>Instrument</th><th>Test</th><th>Status</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}<small>{r[2]}</small></td><td>{r[3]}</td><td><Status s={r[4]}/></td></tr>)}</tbody></table>}

function Status({s}){const c=s==='In progress'?'progress':s==='Completed'||s==='Passed'?'passed':s==='Review'||s==='Submitted'?'review':'failed';return <span className={'status '+c}>{s}</span>}

const demoInstrumentRecords=[
 {id:'INS-2026-024',name:'Precision Bench Scale',type:'Bench scale',manufacturer:'Mettler Toledo',model:'BBA242',serial:'B-824921',max:'600 kg',min:'0.02 kg',e:'0.002 kg',accuracy:'III',location:'Main Laboratory',date:'2026-12-12',status:'Active'},
 {id:'INS-2026-023',name:'Digital Bench Scale',type:'Bench scale',manufacturer:'Essae',model:'DS-852',serial:'ES-55211',max:'150 kg',min:'0.01 kg',e:'0.001 kg',accuracy:'III',location:'Calibration Bay',date:'2026-12-10',status:'Active'},
 {id:'INS-2026-022',name:'Precision Balance',type:'Counter scale',manufacturer:'A&D',model:'GF-1200',serial:'AD-91104',max:'1200 g',min:'0.02 g',e:'0.01 g',accuracy:'II',location:'Sample Room',date:'2026-12-08',status:'Under test'},
 {id:'INS-2026-021',name:'Platform Scale',type:'Platform scale',manufacturer:'Weigh India',model:'WI-300',serial:'WI-300-88',max:'300 kg',min:'0.5 kg',e:'0.05 kg',accuracy:'III',location:'Weighing Hall',date:'2026-12-05',status:'Active'},
 {id:'INS-2026-020',name:'Compact Indicator Scale',type:'Bench scale',manufacturer:'CAS',model:'CI-200A',serial:'CAS-2107',max:'200 kg',min:'0.1 kg',e:'0.01 kg',accuracy:'II',location:'Archive Store',date:'2026-11-28',status:'Retired'}
];

function getDemoInstrumentRecords(){
 try{
  const saved=JSON.parse(localStorage.getItem('ws-instruments')||'[]');
  return [...demoInstrumentRecords,...(Array.isArray(saved)?saved:[])];
 }catch{return demoInstrumentRecords}
}

function saveDemoInstrument(record){
 const saved=JSON.parse(localStorage.getItem('ws-instruments')||'[]');
 const records=Array.isArray(saved)?saved:[];
 const index=records.findIndex(item=>item.id===record.id);
 if(index>=0) records[index]=record; else records.push(record);
 localStorage.setItem('ws-instruments',JSON.stringify(records));
}

function Instruments(){
 const nav=useNavigate();
 const [q,setQ]=useState('');
 const [status,setStatus]=useState('All');
 const rows=getDemoInstrumentRecords().filter(r=>(`${r.id} ${r.name} ${r.type} ${r.manufacturer} ${r.model} ${r.serial} ${r.location}`).toLowerCase().includes(q.toLowerCase())&&(status==='All'||r.status===status));
 return <>
  <PageHeader title="Instrument Management" subtitle="Registered NAWI records • Demonstration data" action={<button className="primary" onClick={()=>nav('/instruments/new')}><Plus size={17}/> Register Instrument</button>}/>
  <div className="alert warning"><AlertTriangle size={16}/><b>Demonstration mode:</b> Registered instruments are stored locally in this browser session.</div>
  <div className="panel table-panel">
   <div className="toolbar"><div className="top-search"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search instrument ID, name, manufacturer, model or serial..."/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Active</option><option>Under test</option><option>Retired</option></select></div>
   <table><thead><tr><th>Instrument ID</th><th>Instrument name / type</th><th>Manufacturer / model</th><th>Serial number</th><th>Max / e</th><th>Accuracy class</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><b>{r.id}</b></td><td>{r.name}<small>{r.type}</small></td><td>{r.manufacturer}<small>{r.model}</small></td><td>{r.serial}</td><td>{r.max}<small>e: {r.e}</small></td><td><b>{r.accuracy}</b></td><td>{r.location}</td><td><Status s={r.status}/></td><td><button className="table-action" title="View instrument" onClick={()=>nav('/instruments/'+r.id)}><Eye size={16}/></button><button className="table-action" title="Edit instrument" onClick={()=>nav('/instruments/'+r.id+'?edit=true')}><Settings size={16}/></button><button className="table-action" title="Start test session" onClick={()=>nav('/test-sessions')}><FlaskConical size={16}/></button></td></tr>)}</tbody></table>
   {rows.length===0&&<Empty/>}
  </div>
 </>
}

function InstrumentForm(){
 const {id}=useParams();
 const nav=useNavigate();
 const location=window.location;
 const editing=id&&new URLSearchParams(location.search).get('edit')==='true';
 const existing=!id||id==='new'?null:getDemoInstrumentRecords().find(item=>item.id===id)||null;
 const [saved,setSaved]=useState(false);
 const [form,setForm]=useState(existing||{name:'',type:'Bench scale',manufacturer:'',model:'',serial:'',max:'',min:'',e:'',accuracy:'III',location:'',date:new Date().toISOString().slice(0,10),status:'Active'});
 const update=(field,value)=>setForm(current=>({...current,[field]:value}));
 const submit=(event)=>{
  event.preventDefault();
  if(!form.name||!form.manufacturer||!form.model||!form.serial||!form.max||!form.min||!form.e||!form.location){return}
  const record={...form,id:existing?.id||`INS-DEMO-${String(Date.now()).slice(-6)}`};
  saveDemoInstrument(record);
  setSaved(true);
  setTimeout(()=>nav('/instruments'),700);
 };
 return <>
  <PageHeader title={existing?(editing?'Edit instrument':'Instrument details'):'Register Instrument'} subtitle="Create or review a locally stored demonstration NAWI record" action={<button className="secondary" onClick={()=>nav('/instruments')}>Cancel</button>}/>
  {saved&&<div className="alert success"><CheckCircle2 size={16}/>Instrument saved successfully in demonstration mode.</div>}
  <form className="panel form-grid" onSubmit={submit}>
   <h3>Instrument identification</h3>
   <div className="form-grid-inner">
    <Field label="Instrument name *"><input required value={form.name} onChange={e=>update('name',e.target.value)} placeholder="e.g. Precision Bench Scale"/></Field>
    <Field label="Instrument type *"><select required value={form.type} onChange={e=>update('type',e.target.value)}><option>Bench scale</option><option>Platform scale</option><option>Counter scale</option><option>Weighbridge</option></select></Field>
    <Field label="Manufacturer *"><input required value={form.manufacturer} onChange={e=>update('manufacturer',e.target.value)} placeholder="Manufacturer"/></Field>
    <Field label="Model number *"><input required value={form.model} onChange={e=>update('model',e.target.value)} placeholder="Model"/></Field>
    <Field label="Serial number *"><input required value={form.serial} onChange={e=>update('serial',e.target.value)} placeholder="Serial number"/></Field>
    <Field label="Maximum capacity *"><input required type="number" min="0" step="any" value={form.max?.toString().replace(/[^0-9.]/g,'')||''} onChange={e=>update('max',`${e.target.value} kg`)} placeholder="600"/></Field>
    <Field label="Minimum capacity *"><input required type="number" min="0" step="any" value={form.min?.toString().replace(/[^0-9.]/g,'')||''} onChange={e=>update('min',`${e.target.value} kg`)} placeholder="0.02"/></Field>
    <Field label="Verification scale interval e *"><input required type="number" min="0" step="any" value={form.e?.toString().replace(/[^0-9.]/g,'')||''} onChange={e=>update('e',`${e.target.value} kg`)} placeholder="0.002"/></Field>
    <Field label="Accuracy class *"><select required value={form.accuracy} onChange={e=>update('accuracy',e.target.value)}><option>I</option><option>II</option><option>III</option><option>IIII</option></select></Field>
    <Field label="Instrument location *"><input required value={form.location} onChange={e=>update('location',e.target.value)} placeholder="Laboratory or hall"/></Field>
    <Field label="Registration date *"><input required type="date" value={form.date} onChange={e=>update('date',e.target.value)}/></Field>
    <Field label="Status"><select value={form.status} onChange={e=>update('status',e.target.value)}><option>Active</option><option>Under test</option><option>Retired</option></select></Field>
   </div>
   <div className="form-actions"><button type="button" className="secondary" onClick={()=>nav('/instruments')}>Cancel</button><button className="primary" type="submit"><CheckCircle2 size={16}/> {existing&&editing?'Save changes':'Save instrument'}</button></div>
  </form>
 </>
}
function Field({label,children}){return <label className="field">{label}{children}</label>}

function Tests(){
 const nav=useNavigate();
 const [q,setQ]=useState('');
 const [status,setStatus]=useState('All');
 const modules=['Weighing performance','Eccentricity','Repeatability','Discrimination','Sensitivity','Tare','Zero setting','Temperature effect','Voltage variation','Warm-up','Creep','Span stability'];
 const rows=[
  {id:'TS-2026-1842',instrumentId:'INS-2026-024',instrument:'Mettler Toledo BBA242',date:'18 Dec 2026',tester:'A. Sharma',status:'In progress'},
  {id:'TS-2026-1841',instrumentId:'INS-2026-023',instrument:'Essae DS-852',date:'17 Dec 2026',tester:'Priya Rao',status:'Completed'},
  {id:'TS-2026-1840',instrumentId:'INS-2026-022',instrument:'A&D GF-1200',date:'16 Dec 2026',tester:'A. Sharma',status:'Submitted'},
  {id:'TS-2026-1839',instrumentId:'INS-2026-021',instrument:'Weigh India WI-300',date:'15 Dec 2026',tester:'V. Menon',status:'Review'}
 ];
 const savedStatuses=getSavedTestData();
 const rowsWithDraft=rows.map(row=>{const saved=savedStatuses.find(item=>item.sessionId===row.id);return saved?{...row,status:saved.status}:row});
 const filtered=rowsWithDraft.filter(r=>(r.id+' '+r.instrumentId+' '+r.instrument+' '+r.tester).toLowerCase().includes(q.toLowerCase())&&(status==='All'||r.status===status));
 return <>
  <PageHeader title="Test Sessions" subtitle="Create and manage NAWI laboratory testing • Demonstration data" action={<button className="primary" onClick={()=>nav('/test-sessions/new')}><Plus size={17}/> Create Test Session</button>}/>
  <div className="alert warning"><AlertTriangle size={16}/><b>Demonstration mode:</b> The records below are sample data and are not real laboratory measurements.</div>
  <div className="panel table-panel">
   <div className="toolbar"><div className="top-search"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search session, instrument or tester"/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>In progress</option><option>Completed</option><option>Submitted</option><option>Review</option></select></div>
   <table><thead><tr><th>Test Session ID</th><th>Instrument ID</th><th>Instrument name</th><th>Test date</th><th>Tester</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><b>{r.id}</b></td><td>{r.instrumentId}</td><td>{r.instrument}</td><td>{r.date}</td><td>{r.tester}</td><td><Status s={r.status}/></td><td><button className="table-action" title="View test session" onClick={()=>nav('/test-sessions/'+r.id)}><Eye size={16}/></button><button className="table-action" title="Edit test session" onClick={()=>nav('/test-sessions/'+r.id)}><Settings size={16}/></button></td></tr>)}</tbody></table>
   {filtered.length===0&&<Empty/>}
  </div>
  <h3 className="section-title">NAWI test categories</h3><div className="module-grid">{modules.map((m,i)=><button key={m} onClick={()=>nav('/test-sessions/TS-2026-1842')}><span>{i+1}</span><b>{m}</b><ChevronRight size={16}/></button>)}</div>
 </>
}

function NewTestSession(){
 const nav=useNavigate();
 const {user}=useAuth();
 const [saved,setSaved]=useState(false);
 const [instrument,setInstrument]=useState('INS-2026-024');
 const [selected,setSelected]=useState(['Weighing performance','Repeatability']);
 const toggle=(name)=>setSelected(current=>current.includes(name)?current.filter(x=>x!==name):[...current,name]);
 const submit=(event)=>{
  event.preventDefault();
  setSaved(true);
 };
 const categories=['Weighing performance','Eccentricity','Repeatability','Discrimination','Sensitivity','Tare','Zero setting','Temperature effect','Voltage variation','Warm-up','Creep','Span stability'];
 return <>
  <PageHeader title="Create Test Session" subtitle="Register a demonstration NAWI test session" action={<button className="secondary" onClick={()=>nav('/test-sessions')}>Cancel</button>}/>
  {saved&&<div className="alert success"><CheckCircle2 size={16}/>Test session created in demonstration mode. <button type="button" className="text-btn" onClick={()=>nav('/test-sessions/TS-DEMO-1843')}>Open session</button></div>}
  <form className="panel form-grid" onSubmit={submit}>
   <h3>Session details</h3>
   <div className="form-grid-inner">
    <Field label="Instrument *"><select required value={instrument} onChange={e=>setInstrument(e.target.value)}><option value="">Select instrument</option><option value="INS-2026-024">INS-2026-024 — Mettler Toledo BBA242</option><option value="INS-2026-023">INS-2026-023 — Essae DS-852</option><option value="INS-2026-022">INS-2026-022 — A&amp;D GF-1200</option><option value="INS-2026-021">INS-2026-021 — Weigh India WI-300</option></select></Field>
    <Field label="Test date *"><input required type="date" defaultValue="2026-12-18"/></Field>
    <Field label="Tester"><input value={user?.name||'Demo Tester'} readOnly/></Field>
    <Field label="Laboratory"><input defaultValue="Demo Laboratory" readOnly/></Field>
    <Field label="Environmental temperature (°C)"><input type="number" step="0.1" defaultValue="23"/></Field>
    <Field label="Relative humidity (%)"><input type="number" step="0.1" defaultValue="55"/></Field>
   </div>
   <h3>NAWI test categories</h3>
   <div className="module-grid">{categories.map((category,index)=><button type="button" key={category} className={selected.includes(category)?'active':''} onClick={()=>toggle(category)}><span>{index+1}</span><b>{category}</b>{selected.includes(category)&&<CheckCircle2 size={16}/>}</button>)}</div>
   <Field label="Test notes"><textarea placeholder="Enter demonstration test conditions or notes"/></Field>
   <div className="form-actions"><button type="button" className="secondary" onClick={()=>nav('/test-sessions')}>Cancel</button><button className="primary" type="submit"><Plus size={16}/> Create Test Session</button></div>
  </form>
 </>
}
function Results(){
 const [exportMessage,setExportMessage]=useState('');
 const saved=getSavedTestData();
 const rows=saved.flatMap(record=>(record.observations||[]).map(observation=>({sessionId:record.sessionId,instrumentId:record.instrumentId||'INS-2026-024',instrument:'Mettler Toledo BBA242',module:record.module,load:observation.load,indication:observation.indication,reference:observation.reference,error:observation.error,evaluation:'NOT EVALUATED',status:record.status||'Draft'})));
 const demoRows=[{load:0,error:0,status:'NOT EVALUATED'},{load:100,error:0.1,status:'DEMO'},{load:300,error:-0.08,status:'DEMO'},{load:600,error:0.15,status:'DEMO'}];
 const exportCsv=()=>{
  if(!rows.length){setExportMessage('No saved test observations are available to export.');return}
  const headers=['Export date','Test session ID','Instrument ID','Instrument details','Test module','Applied load','Indication','Reference value','Error','Evaluation status','Record status','Temperature C','Relative humidity percent','Loading direction'];
  const csvRows=rows.map(row=>{const record=saved.find(item=>item.sessionId===row.sessionId&&row.module);return [new Date().toISOString(),row.sessionId,row.instrumentId,row.instrument,row.module,row.load,row.indication,row.reference,row.error,row.evaluation,row.status,record?.temperature||'',record?.humidity||'',record?.direction||'']});
  const escape=value=>`"${String(value??'').replace(/"/g,'""')}"`;
  const csv=[headers.map(escape).join(','),...csvRows.map(row=>row.map(escape).join(','))].join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');const sessionId=rows[0]?.sessionId||'DEMO';link.href=url;link.download=`WeighSure_Results_${sessionId}.csv`;document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);setExportMessage(`CSV exported successfully: WeighSure_Results_${sessionId}.csv`);
 };
 return <>
  <PageHeader title="Test Results" subtitle="Saved observations and illustrative evaluation" action={<button className="secondary" onClick={exportCsv}><Download size={16}/> Export CSV</button>}/>
  {exportMessage&&<div className={rows.length?'alert success':'alert warning'}>{rows.length ? <CheckCircle2 size={16}/> : <AlertTriangle size={16}/>} {exportMessage}</div>}
  <div className="alert warning"><AlertTriangle size={16}/><b>Demonstration mode:</b> Saved data is illustrative. No OIML MPE rules or certified compliance claims are used.</div>
  <div className="stats-grid"><Stat label="Saved observations" value={rows.length||'0'} icon={ClipboardCheck} color="#143c69"/><Stat label="Maximum absolute error" value={rows.length?`${Math.max(...rows.map(r=>Math.abs(Number(r.error)||0)))} units`:'—'} icon={Scale} color="#d49a28"/><Stat label="Evaluated results" value="0" icon={ShieldCheck} color="#15988d"/><Stat label="Overall status" value="Not evaluated" icon={XCircle} color="#7b66a8"/></div>
  {rows.length>0&&<div className="panel table-panel" style={{marginTop:'14px'}}><table><thead><tr><th>Session</th><th>Module</th><th>Load</th><th>Indication</th><th>Reference</th><th>Error</th><th>Evaluation</th></tr></thead><tbody>{rows.map((row,index)=><tr key={`${row.sessionId}-${row.module}-${index}`}><td><b>{row.sessionId}</b></td><td>{row.module}</td><td>{row.load}</td><td>{row.indication}</td><td>{row.reference}</td><td>{row.error}</td><td><Status s={row.evaluation}/></td></tr>)}</tbody></table></div>}
  <div className="dashboard-grid"><section className="panel"><div className="panel-head"><h3>Measured error vs load</h3></div><div className="line-chart">{(rows.length?rows.map(r=>({load:Number(r.load)||0,error:Number(r.error)||0,status:r.evaluation})):demoRows).map((d,i)=><div key={i} style={{height:40+d.error*120+'%'}}><span>{d.error}</span><small>{d.load}</small></div>)}</div></section><section className="panel"><div className="panel-head"><h3>Test result summary</h3></div><div className="summary-list"><p><span>Weighing performance</span><b>NOT EVALUATED</b></p><p><span>Eccentricity</span><b>NOT EVALUATED</b></p><p><span>Repeatability</span><b>NOT EVALUATED</b></p><p><span>Temperature effect</span><b>MISSING DATA</b></p></div></section></div>
 </>
}

function Reports(){const nav=useNavigate();const rows=[['WS-2026-0184','INS-2026-023','17 Dec 2026','Not evaluated','Review'],['WS-2026-0183','INS-2026-022','16 Dec 2026','Demo only','Draft'],['WS-2026-0182','INS-2026-021','15 Dec 2026','Not evaluated','Awaiting approval']];const download=(id)=>window.open(`${apiUrl}/api/reports/${id}/pdf`,'_blank');return <><PageHeader title="Report History" subtitle="Generated test reports and approval records" action={<button className="primary" onClick={()=>nav('/reports/new')}><Plus size={17}/> Generate report</button>}/><div className="panel table-panel"><div className="toolbar"><div className="top-search"><Search size={16}/><input placeholder="Search report or instrument"/></div><select><option>All approval status</option><option>Draft</option><option>Awaiting approval</option><option>Approved</option></select></div><table><thead><tr><th>Report ID</th><th>Instrument</th><th>Issue date</th><th>Test status</th><th>Approval</th><th>Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td><td><Status s={r[4]}/></td><td><button className="table-action" onClick={()=>nav('/verify')}><Eye size={16}/></button><button className="table-action" onClick={()=>download(r[0])}><Download size={16}/></button></td></tr>)}</tbody></table></div></>
}

function Verify(){const [id,setId]=useState('WS-2026-0184');const [checked,setChecked]=useState(false);return <><PageHeader title="QR Verification" subtitle="Public report identification check"/><div className="verify-layout"><section className="panel verify-card"><div className="qr"><div className="qr-grid">{Array.from({length:49}).map((_,i)=><i key={i} className={((i*7+i)%5===0)?'dark':''}/>)}</div></div><h3>Verify a report</h3><p>Enter the report identification number printed below the QR code.</p><div className="verify-input"><input value={id} onChange={e=>setId(e.target.value)} placeholder="WS-2026-XXXX"/><button className="primary" onClick={()=>setChecked(true)}>Verify</button></div></section>{checked&&<section className="panel verification-result"><div className="demo-verification"><AlertTriangle size={22}/><div><b>DEMO REPORT — NOT VERIFIED AS OFFICIAL</b><p>This record is for demonstration only and is not a legal metrology certificate.</p></div></div><dl><dt>Report ID</dt><dd>{id}</dd><dt>Issue date</dt><dd>17 December 2026</dd><dt>Instrument</dt><dd>INS-2026-023 • Essae DS-852</dd><dt>Verification status</dt><dd><Status s="Demo only"/></dd></dl></section>}</div></>
}

function ImportData(){const [file,setFile]=useState(null);const [preview,setPreview]=useState(false);const [error,setError]=useState('');const select=e=>{const f=e.target.files[0];if(!f)return;if(!/\.(csv|xlsx)$/i.test(f.name)){setError('Only CSV or Excel (.xlsx) files are supported.');return;}setError('');setFile(f)};const upload=async()=>{if(!file)return;setPreview(true)};return <><PageHeader title="CSV & Excel Import" subtitle="Validate and preview reading data before importing"/><div className="import-layout"><section className="panel"><h3>Upload file</h3><label className="dropzone"><Upload size={28}/><b>{file?file.name:'Drop a file or browse'}</b><span>CSV or XLSX • Maximum 10 MB</span><input type="file" accept=".csv,.xlsx" onChange={select}/></label>{error&&<div className="alert error"><AlertTriangle size={16}/>{error}</div>}<button className="primary" disabled={!file} onClick={upload}>Preview import</button></section>{preview&&<section className="panel"><h3>Import preview</h3><div className="alert success"><CheckCircle2 size={16}/>2 columns recognised. 3 sample rows validated for numeric readings.</div><table><thead><tr><th>Load (kg)</th><th>Indication (kg)</th><th>Reference (kg)</th></tr></thead><tbody><tr><td>0</td><td>0.00</td><td>0.00</td></tr><tr><td>300</td><td>299.92</td><td>300.00</td></tr><tr><td>600</td><td>600.15</td><td>600.00</td></tr></tbody></table><button className="primary" onClick={()=>setPreview(false)}>Confirm import</button></section>}</div></>
}

function Audit(){const rows=[['17 Dec 2026, 10:42','A. Sharma','Created','Instrument INS-2026-024'],['17 Dec 2026, 09:18','A. Sharma','Submitted','Test session TS-2026-1842'],['16 Dec 2026, 16:05','Priya Rao','Reviewed','Report WS-2026-0184'],['16 Dec 2026, 15:22','V. Menon','Approval record','Report WS-2026-0183']];return <><PageHeader title="Audit Trail" subtitle="Immutable record of laboratory activity"/><div className="panel table-panel"><table><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Affected record</th><th></th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><td>{r[0]}</td><td><b>{r[1]}</b></td><td><Status s={r[2]}/></td><td>{r[3]}</td><td><button className="table-action"><Eye size={16}/></button></td></tr>)}</tbody></table></div></>
}

function UsersPage(){
 const defaults=[{name:'A. Sharma',email:'tester@weighsure.local',role:'Tester',status:'Active'},{name:'Priya Rao',email:'reviewer@weighsure.local',role:'Reviewer',status:'Active'},{name:'V. Menon',email:'approver@weighsure.local',role:'Approver',status:'Active'},{name:'Lab Administrator',email:'admin@weighsure.local',role:'Administrator',status:'Active'}];
 const [users,setUsers]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('ws-demo-users')||'[]');return [...defaults,...(Array.isArray(saved)?saved:[])]}catch{return defaults}});
 const [open,setOpen]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');
 const [form,setForm]=useState({name:'',email:'',password:'',confirm:'',role:'Tester',status:'Active'});
 const update=(field,value)=>setForm(current=>({...current,[field]:value}));
 const submit=e=>{
  e.preventDefault();setError('');setMessage('');
  if(!form.name.trim()||!form.email.trim()||!form.password||!form.confirm){setError('All required fields must be completed.');return}
  if(!/^\S+@\S+\.\S+$/.test(form.email)){setError('Enter a valid email address.');return}
  if(form.password.length<6){setError('Password must contain at least 6 characters.');return}
  if(form.password!==form.confirm){setError('Password and confirm password do not match.');return}
  const email=form.email.trim().toLowerCase();
  if(users.some(user=>user.email.toLowerCase()===email)){setError('A user with this email address already exists.');return}
  const newUser={name:form.name.trim(),email,role:form.role,status:form.status,demo:true};
  const next=[...users,newUser];setUsers(next);
  const custom=next.filter(user=>user.demo).map(({passwordHash,...user})=>user);localStorage.setItem('ws-demo-users',JSON.stringify(custom));
  setMessage(`Demo user ${newUser.name} was created successfully. Passwords are not displayed or stored in the browser table.`);setForm({name:'',email:'',password:'',confirm:'',role:'Tester',status:'Active'});setOpen(false);
 };
 return <>
  <PageHeader title="User Management" subtitle="Laboratory users and role assignments • Demo accounts" action={<button className="primary" onClick={()=>{setError('');setMessage('');setOpen(true)}}><Plus size={17}/> Add user</button>}/>
  {message&&<div className="alert success"><CheckCircle2 size={16}/>{message}</div>}{error&&!open&&<div className="alert error"><AlertTriangle size={16}/>{error}</div>}
  {open&&<div className="user-modal-backdrop"><form className="panel user-modal" onSubmit={submit}><div className="panel-head"><div><h3>Add demo user</h3><p>Local demonstration account — not production authentication</p></div><button type="button" className="table-action" onClick={()=>setOpen(false)}><X size={16}/></button></div>{error&&<div className="alert error"><AlertTriangle size={16}/>{error}</div>}<div className="form-grid-inner"><Field label="Full name *"><input required value={form.name} onChange={e=>update('name',e.target.value)} placeholder="Full name"/></Field><Field label="Email address *"><input required type="email" value={form.email} onChange={e=>update('email',e.target.value)} placeholder="name@example.com"/></Field><Field label="Password *"><input required type="password" value={form.password} onChange={e=>update('password',e.target.value)} placeholder="Minimum 6 characters"/></Field><Field label="Confirm password *"><input required type="password" value={form.confirm} onChange={e=>update('confirm',e.target.value)} placeholder="Re-enter password"/></Field><Field label="Role *"><select value={form.role} onChange={e=>update('role',e.target.value)}><option>Tester</option><option>Reviewer</option><option>Approver</option><option>Administrator</option></select></Field><Field label="Account status"><select value={form.status} onChange={e=>update('status',e.target.value)}><option>Active</option><option>Inactive</option></select></Field></div><div className="form-actions"><button type="button" className="secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="primary" type="submit"><Plus size={16}/> Save demo user</button></div></form></div>}
  <div className="panel table-panel"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>{users.map(user=><tr key={user.email}><td><b>{user.name}</b>{user.demo&&<small>Demo account</small>}</td><td>{user.email}</td><td>{user.role}</td><td><Status s={user.status}/></td><td><button className="table-action" title="User settings"><Settings size={16}/></button></td></tr>)}</tbody></table></div>
 </>
}
function SettingsPage(){return <><PageHeader title="Settings" subtitle="Profile, laboratory and application configuration"/><div className="settings-grid"><section className="panel"><h3>Laboratory information</h3><Field label="Laboratory name"><input defaultValue="Demo Laboratory"/></Field><Field label="Address"><textarea defaultValue="Demonstration environment only"/></Field><Field label="Accreditation number"><input placeholder="Unconfigured"/></Field><button className="primary">Save laboratory</button></section><section className="panel"><h3>Report settings</h3><Field label="Report prefix"><input defaultValue="WS-DEMO"/></Field><Field label="Default units"><select><option>SI (kg)</option></select></Field><Field label="Standard edition"><select><option>Unverified — demonstration</option></select></Field><button className="primary">Save settings</button></section></div></>
}

function TestDetail(){
 const {id}=useParams();
 const sessionId=id||'TS-DEMO';
 const modules=['Weighing performance','Eccentricity','Repeatability','Discrimination','Sensitivity','Tare','Zero setting','Temperature effect','Voltage variation','Warm-up','Creep','Span stability'];
 const [activeModule,setActiveModule]=useState('Weighing performance');
 const [temperature,setTemperature]=useState('23');
 const [humidity,setHumidity]=useState('55');
 const [direction,setDirection]=useState('Increasing');
 const [status,setStatus]=useState('In progress');
 const [rows,setRows]=useState([{load:'0',indication:'0.00',ref:'0.00',error:'0.00'}]);
 const [message,setMessage]=useState('');
 const [error,setError]=useState('');

 const loadModule=(module)=>{
  const record=getSavedTestData().find(item=>item.sessionId===sessionId&&item.module===module);
  if(record){setRows(record.observations?.length?record.observations.map(row=>({load:String(row.load??''),indication:String(row.indication??''),ref:String(row.reference??''),error:String(row.error??'')})):[{load:'',indication:'',ref:'',error:''}]);setTemperature(String(record.temperature??'23'));setHumidity(String(record.humidity??'55'));setDirection(record.direction||'Increasing');setStatus(record.status||'In progress')}else{setRows([{load:'',indication:'',ref:'',error:''}]);setTemperature('23');setHumidity('55');setDirection('Increasing');setStatus('In progress')}
 };
 useEffect(()=>{loadModule(activeModule)},[sessionId]);

 const selectModule=module=>{setActiveModule(module);setMessage('');setError('');loadModule(module)};
 const add=()=>setRows([...rows,{load:'',indication:'',ref:'',error:''}]);
 const saveRecord=nextStatus=>{
  const record={sessionId,instrumentId:'INS-2026-024',instrument:'Mettler Toledo BBA242',module:activeModule,temperature,humidity,direction,status:nextStatus,observations:rows.map(row=>({load:row.load,indication:row.indication,reference:row.ref,error:row.error}))};
  saveTestRecord(record);setStatus(nextStatus);setMessage(nextStatus==='Draft'?`Draft saved for ${activeModule}. You can reopen this session and continue editing.`:`Observations saved for ${activeModule}. Saved values are available on Results.`);setError('');
 };
 const saveDraft=e=>{e.preventDefault();saveRecord('Draft')};
 const submit=e=>{
  e.preventDefault();setError('');setMessage('');
  if(!temperature||!humidity||!direction){setError('Enter environmental details and loading direction.');return}
  if(rows.length===0){setError('Add at least one observation.');return}
  const invalid=rows.find(row=>row.load.trim===''||row.indication.trim===''||row.ref.trim===''||row.error.trim===''||![row.load,row.indication,row.ref,row.error].every(value=>Number.isFinite(Number(value))));
  if(invalid){setError('Complete every observation with valid numeric applied load, indication, reference value and error fields.');return}
  saveRecord('In progress');
 };
 return <>
  <PageHeader title="Test Session" subtitle={`${sessionId} • Mettler Toledo BBA242 • Serial B-824921`} action={<Status s={status}/>}/>
  {message&&<div className="alert success"><CheckCircle2 size={16}/>{message}</div>}{error&&<div className="alert error"><AlertTriangle size={16}/>{error}</div>}
  <div className="test-layout"><aside className="test-nav"><b>Test modules</b>{modules.map((module,index)=><button type="button" className={activeModule===module?'active':''} key={module} onClick={()=>selectModule(module)}><span>{index+1}</span>{module}</button>)}</aside>
   <form className="panel test-form" onSubmit={submit}><div className="panel-head"><div><h3>{activeModule}</h3><p>Increasing and decreasing load observations</p></div><span className="demo-tag">DEMO CALCULATION</span></div>
    <div className="test-meta"><Field label="Environmental temperature (°C)"><input type="number" step="0.1" value={temperature} onChange={e=>setTemperature(e.target.value)}/></Field><Field label="Relative humidity (%)"><input type="number" step="0.1" value={humidity} onChange={e=>setHumidity(e.target.value)}/></Field><Field label="Loading direction"><select value={direction} onChange={e=>setDirection(e.target.value)}><option>Increasing</option><option>Decreasing</option></select></Field></div>
    <div className="observation-table"><table><thead><tr><th>Applied load</th><th>Indication</th><th>Reference value</th><th>Error</th><th></th></tr></thead><tbody>{rows.map((row,index)=><tr key={index}><td><input type="number" step="any" value={row.load} onChange={e=>setRows(rows.map((item,itemIndex)=>itemIndex===index?{...item,load:e.target.value}:item))}/></td><td><input type="number" step="any" value={row.indication} onChange={e=>setRows(rows.map((item,itemIndex)=>itemIndex===index?{...item,indication:e.target.value}:item))}/></td><td><input type="number" step="any" value={row.ref} onChange={e=>setRows(rows.map((item,itemIndex)=>itemIndex===index?{...item,ref:e.target.value}:item))}/></td><td><input type="number" step="any" value={row.error} onChange={e=>setRows(rows.map((item,itemIndex)=>itemIndex===index?{...item,error:e.target.value}:item))}/></td><td><button type="button" className="table-action" onClick={()=>setRows(rows.filter((_,itemIndex)=>itemIndex!==index))}><X size={15}/></button></td></tr>)}</tbody></table></div>
    <button type="button" className="secondary" onClick={add}><Plus size={16}/> Add observation</button>
    <div className="form-actions"><button type="button" className="secondary" onClick={saveDraft}>Save draft</button><button className="primary" type="submit">Save observations</button></div>
   </form>
  </div>
 </>
}
function HeaderActions(){
 const navigate=useNavigate();
 const [search,setSearch]=useState('');
 const [searchOpen,setSearchOpen]=useState(false);
 const [searchIndex,setSearchIndex]=useState(0);
 const [notificationsOpen,setNotificationsOpen]=useState(false);
 const searchRef=useRef(null);
 const notificationRef=useRef(null);

 const instruments=useMemo(()=>getDemoInstrumentRecords().map(item=>({id:item.id,title:item.name,details:`${item.manufacturer} ${item.model} • ${item.serial}`,category:'Instrument',path:`/instruments/${item.id}`})),[]);
 const sessions=[
  {id:'TS-2026-1842',title:'Mettler Toledo BBA242',details:'In progress • 18 Dec 2026',category:'Test Session',path:'/test-sessions/TS-2026-1842'},
  {id:'TS-2026-1841',title:'Essae DS-852',details:'Completed • 17 Dec 2026',category:'Test Session',path:'/test-sessions/TS-2026-1841'},
  {id:'TS-2026-1840',title:'A&D GF-1200',details:'Submitted • 16 Dec 2026',category:'Test Session',path:'/test-sessions/TS-2026-1840'}
 ];
 const reports=[
  {id:'WS-2026-0184',title:'Essae DS-852',details:'Not evaluated • 17 Dec 2026',category:'Report',path:'/verify'},
  {id:'WS-2026-0183',title:'A&D GF-1200',details:'Demo report • 16 Dec 2026',category:'Report',path:'/verify'},
  {id:'WS-2026-0182',title:'Weigh India WI-300',details:'Awaiting approval • 15 Dec 2026',category:'Report',path:'/verify'}
 ];

 const [notifications,setNotifications]=useState(()=>{
  const defaults=[
   {id:'n1',title:'Test session submitted',message:'TS-2026-1840 was submitted for reviewer action.',time:'18 Dec 2026 • 10:42',read:false},
   {id:'n2',title:'Report awaiting approval',message:'WS-2026-0184 is awaiting approval.',time:'18 Dec 2026 • 09:18',read:false},
   {id:'n3',title:'Instrument registered',message:'INS-2026-024 registration was completed.',time:'17 Dec 2026 • 16:05',read:true},
   {id:'n4',title:'Test session completed',message:'TS-2026-1841 completed the available observations.',time:'17 Dec 2026 • 14:22',read:true},
   {id:'n5',title:'Verification reminder',message:'Demo report verification reminder for WS-2026-0184.',time:'16 Dec 2026 • 11:30',read:true}
  ];
  try{const saved=JSON.parse(localStorage.getItem('ws-notifications')||'null');return Array.isArray(saved)?defaults.map(item=>({...item,read:saved.find(x=>x.id===item.id)?.read??item.read})):defaults}catch{return defaults}
 });

 useEffect(()=>{localStorage.setItem('ws-notifications',JSON.stringify(notifications));},[notifications]);
 useEffect(()=>{const close=e=>{if(searchRef.current&&!searchRef.current.contains(e.target))setSearchOpen(false);if(notificationRef.current&&!notificationRef.current.contains(e.target))setNotificationsOpen(false)};document.addEventListener('mousedown',close);return()=>document.removeEventListener('mousedown',close)},[]);

 const query=search.trim().toLowerCase();
 const results=query?[...instruments,...sessions,...reports].filter(item=>`${item.id} ${item.title} ${item.details}`.toLowerCase().includes(query)).slice(0,8):[];
 const chooseResult=path=>{setSearch('');setSearchOpen(false);navigate(path)};
 const handleSearchKey=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();setSearchIndex(i=>Math.min(i+1,Math.max(results.length-1,0)))}
  if(e.key==='ArrowUp'){e.preventDefault();setSearchIndex(i=>Math.max(i-1,0))}
  if(e.key==='Enter'&&results[searchIndex])chooseResult(results[searchIndex].path);
  if(e.key==='Escape')setSearchOpen(false);
 };
 const markRead=id=>setNotifications(items=>items.map(item=>item.id===id?{...item,read:true}:item));
 const unread=notifications.filter(item=>!item.read).length;

 return <>
  <div className="global-search" ref={searchRef}><Search size={17}/><input value={search} onChange={e=>{setSearch(e.target.value);setSearchIndex(0);setSearchOpen(true)}} onFocus={()=>search&&setSearchOpen(true)} onKeyDown={handleSearchKey} placeholder="Search instruments, reports..." aria-label="Global search"/>{search&&<button type="button" className="search-clear" onClick={()=>{setSearch('');setSearchOpen(false)}} aria-label="Clear search">×</button>}{searchOpen&&search&&<div className="search-dropdown">{results.length?results.map((item,index)=><button type="button" key={`${item.category}-${item.id}`} className={index===searchIndex?'active':''} onMouseEnter={()=>setSearchIndex(index)} onClick={()=>chooseResult(item.path)}><span className="search-category">{item.category}</span><b>{item.id}</b><small>{item.title} • {item.details}</small></button>):<div className="search-empty"><b>No results found</b><span>Try an instrument, session or report ID.</span></div>}</div>}</div>
  <div className="notification-area" ref={notificationRef}><button type="button" className="icon-btn bell-button" onClick={()=>setNotificationsOpen(open=>!open)} aria-label="Notifications"><Bell size={19}/>{unread>0&&<span className="notification-count">{unread}</span>}</button>{notificationsOpen&&<div className="notification-panel"><div className="notification-head"><div><b>Notifications</b><small>{unread} unread</small></div><button type="button" onClick={()=>setNotifications(items=>items.map(item=>({...item,read:true})))}>Mark all as read</button></div><div className="notification-list">{notifications.map(item=><button type="button" key={item.id} className={item.read?'notification-item':'notification-item unread'} onClick={()=>markRead(item.id)}><span className="notification-dot"/><div><b>{item.title}</b><p>{item.message}</p><small>{item.time}</small></div>{!item.read&&<span className="unread-label">Unread</span>}</button>)}</div></div>}</div>
 </>
}

const getSavedTestData=()=>{try{const saved=JSON.parse(localStorage.getItem('ws-test-data')||'[]');return Array.isArray(saved)?saved:[]}catch{return []}};
const saveTestRecord=(record)=>{const saved=getSavedTestData();const key=`${record.sessionId}::${record.module}`;const index=saved.findIndex(item=>`${item.sessionId}::${item.module}`===key);const next=index>=0?saved.map((item,i)=>i===index?record:item):[...saved,record];localStorage.setItem('ws-test-data',JSON.stringify(next));return next};

export default function App(){const [user,setUser]=useState(()=>{try{const stored=JSON.parse(localStorage.getItem('ws-user'));return stored&&stored.email&&stored.role&&stored.name?stored:null}catch{return null}});const login=(u,t)=>{const authenticated={...u,email:u.email||'',role:u.role||'Tester'};localStorage.setItem('ws-user',JSON.stringify(authenticated));localStorage.setItem('ws-token',t||'demo-token');setUser(authenticated)};const logout=()=>{localStorage.removeItem('ws-user');localStorage.removeItem('ws-token');setUser(null)};const value=useMemo(()=>({user,login,logout}),[user]);return <AuthContext.Provider value={value}><Routes><Route path="/login" element={user?<Navigate to="/dashboard" replace/>:<Login/>}/><Route path="/*" element={user?<Layout/>:<Navigate to="/login" replace/>}/></Routes></AuthContext.Provider>}
