import pytest
from fastapi.testclient import TestClient
from backend.app import create_app
from rdflib import Graph

@pytest.fixture
def app(tmp_path):return create_app(tmp_path/'test.sqlite')

def client(app,user):
    c=TestClient(app,headers={'X-FieldScope':'1'})
    assert c.post('/api/login',json={'username':user,'password':'fieldscope-demo'}).status_code==200
    return c

def package(c,task='WO-1042'):
    r=c.post(f'/api/tasks/{task}/package',json={});assert r.status_code==200,r.text
    return r.json()

def submission(p,**changes):
    obs={'id':'test-observation-0001','check_id':'serial','verdict':'mismatch','actual':'AX-999','note':'Physical label differs','observed_at':'2026-11-24T09:30:00Z'}
    obs.update(changes)
    return {'package_id':p['id'],'observations':[obs]}

def test_session_and_csrf(app):
    c=TestClient(app)
    assert c.get('/api/tasks').status_code==401
    assert c.post('/api/login',json={'username':'alex','password':'fieldscope-demo'}).status_code==403
    c.headers['X-FieldScope']='1'
    assert c.post('/api/login',json={'username':'alex','password':'bad'}).status_code==401
    assert client(app,'alex').get('/api/admin/inventory').status_code==403

def test_task_dynamic_projection_and_no_leaks(app):
    alex=client(app,'alex');p=package(alex)
    assert p['task_id']=='WO-1042' and p['user_id']=='alex'
    checks={check['id']:check for check in p['checks']}
    assert checks['uplink-a']['origin_port']=='S-12-NIC1'
    assert checks['uplink-b']['origin_port']=='S-12-NIC2'
    Graph().parse(data=p['ttl'],format='turtle')
    ids={n['id'] for n in p['graph']['nodes']}
    assert {'S-12','P-3','P-3-Port7','C-8','C-10','R12','A2','F02','DC-01'}<=ids
    for forbidden in ['S-14','S-20','R14','C-99','P-3-Port9','S-31','Boreal','AX-020']:
        assert forbidden not in p['ttl']
    assert all(e['source'] in ids and e['target'] in ids for e in p['graph']['edges'])
    panel=next(n for n in p['graph']['nodes'] if n['id']=='P-3')
    assert 'model' not in panel['properties']
    # Prove export traverses the source graph at request time.
    from backend.seed import FS,V
    from rdflib import Literal
    app.state.graph.set((FS['S-12'],V.serial,Literal('CHANGED-IN-CENTRAL-GRAPH')))
    assert 'CHANGED-IN-CENTRAL-GRAPH' in package(alex)['ttl']

def test_sam_context_and_cross_user_denials(app):
    sam=client(app,'sam');p=package(sam,'WO-1043')
    assert 'S-12' in p['ttl'] and 'AX-012' not in p['ttl']
    assert 'C-99' not in p['ttl'] and 'Port9' not in p['ttl']
    assert sam.post('/api/tasks/WO-1042/package',json={}).status_code==403
    assert {t['id'] for t in sam.get('/api/tasks').json()}=={'WO-1043','WO-1044'}
    alex=client(app,'alex');ap=package(alex)
    assert sam.post('/api/submissions',json=submission(ap)).status_code==403

def test_submission_idempotency_and_baseline_preservation(app):
    alex=client(app,'alex');p=package(alex);body=submission(p)
    first=alex.post('/api/submissions',json=body)
    assert first.status_code==200 and first.json()['receipts'][0]['status']=='submitted'
    assert alex.post('/api/submissions',json=body).json()==first.json()
    assert alex.post('/api/submissions',json=submission(p,actual='different')).status_code==409
    assert alex.post('/api/submissions',json=submission(p,id='other-observation',check_id='port7')).status_code==422
    manager=client(app,'morgan');r=manager.get('/api/admin/results').json();assert len(r)==1
    assert 'AX-012' in package(alex)['ttl']

def test_revocation_blocks_new_exports_but_preserves_evidence(app):
    alex=client(app,'alex');p=package(alex);manager=client(app,'morgan')
    assert manager.post('/api/admin/policy',json={'username':'alex','rack':'R12','revoked':True}).status_code==200
    assert alex.post('/api/tasks/WO-1042/package',json={}).status_code==403
    result=alex.post('/api/submissions',json=submission(p))
    assert result.status_code==200 and result.json()['receipts'][0]['status']=='review_pending'
    assert manager.post('/api/admin/tasks/WO-1042/assign',json={'username':'sam'}).status_code==403
    assert manager.post('/api/admin/policy',json={'username':'alex','rack':'R12','revoked':False}).status_code==200
    assert alex.post('/api/tasks/WO-1042/package',json={}).status_code==200

def test_submission_transaction_rolls_back_on_conflict(app):
    alex=client(app,'alex');p=package(alex)
    assert alex.post('/api/submissions',json=submission(p)).status_code==200
    first=submission(p,id='new-observation-0002')['observations'][0]
    conflicting=submission(p,actual='conflict')['observations'][0]
    assert alex.post('/api/submissions',json={'package_id':p['id'],'observations':[first,conflicting]}).status_code==409
    assert len(client(app,'morgan').get('/api/admin/results').json())==1

def test_cross_tab_subject_guard(app):
    alex=client(app,'alex');alex.headers['X-FieldScope-User']='sam'
    assert alex.get('/api/tasks').status_code==409


def test_issued_copy_audit_is_historical_and_preview_is_not_issue(app):
    m=client(app,'morgan');sam=client(app,'sam')
    assert m.get('/api/admin/tasks/WO-1043/preview').status_code==200
    assert m.get('/api/admin/packages').json()==[]
    p=package(sam,'WO-1043')
    issued=m.get('/api/admin/packages').json()
    assert len(issued)==1 and issued[0]['id']==p['id']
    assert issued[0]['device_confirmed_at'] is None
    assert issued[0]['scope_manifest']['S-12']['visibility']=='context'
    assert issued[0]['scope_manifest']['P-3']['inspection_target'] is True
    assert issued[0]['scope_manifest']['P-3']['physical_access'] is True
    assert issued[0]['scope_manifest']['R12']['physical_access'] is False
    assert 'serial' not in next(n for n in issued[0]['graph']['nodes'] if n['id']=='S-12')['properties']
    assert sam.get('/api/admin/packages').status_code==403
    assert sam.get('/api/admin/graph-snapshot').status_code==403
    assert client(app,'alex').post(f"/api/packages/{p['id']}/confirm",json={'sha256':p['sha256']}).status_code==403
    assert sam.post(f"/api/packages/{p['id']}/confirm",json={'sha256':'0'*64}).status_code==409
    first=sam.post(f"/api/packages/{p['id']}/confirm",json={'sha256':p['sha256']})
    assert first.status_code==200
    assert sam.post(f"/api/packages/{p['id']}/confirm",json={'sha256':p['sha256']}).json()==first.json()
    m.post('/api/admin/policy',json={'username':'sam','rack':'R13','revoked':True})
    from backend.seed import FS,V
    from rdflib import Literal
    app.state.graph.set((FS['P-3'],V.model,Literal('CHANGED-AFTER-ISSUE')))
    after=m.get('/api/admin/packages').json()[0]
    assert after['ttl']==p['ttl'] and after['graph']==p['graph']
    assert after['device_confirmed_at']==first.json()['received_at']
    assert 'CHANGED-AFTER-ISSUE' in m.get('/api/admin/graph-snapshot').json()['ttl']
    assert 'CHANGED-AFTER-ISSUE' not in after['ttl']
