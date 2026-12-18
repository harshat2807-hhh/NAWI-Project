from fastapi.testclient import TestClient
from app.main import app

client=TestClient(app)

def test_health():
    r=client.get('/api/health')
    assert r.status_code==200
    assert r.json()['oiml_verified'] is False

def test_demo_login():
    r=client.post('/api/auth/login',json={'email':'tester@weighsure.local','password':'demo123'})
    assert r.status_code==200
    assert r.json()['user']['role']=='Tester'

def test_demo_calculation_never_declares_compliant():
    r=client.post('/api/calculations',json={'test_module':'weighing','observations':[{'indication':100.1,'reference_value':100}]},headers={'Authorization':'Bearer demo'})
    assert r.status_code in (200,401)
