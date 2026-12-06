"""FieldScope demo API: server-side task scoping, rights and append-only observations."""
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path
from uuid import uuid4
from fastapi import FastAPI, HTTPException, Request, Response, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import Literal
from rdflib import Graph, URIRef, RDF, RDFS
from .seed import inventory, FS, V
from .ontology import application_graph

ROOT = Path(__file__).parent
ACCOUNTS = {'morgan':('Morgan Chen','Facility manager','manager'), 'alex':('Alex Rivera','Server technician','technician'), 'sam':('Sam Okafor','Interconnect technician','technician')}
PASSWORD = 'fieldscope-demo'
# Explicit demo entitlements. Context resources have a smaller property projection.
GRANTS = {
 'alex': {'full': {'S-12','S-14','S-12-NIC1','S-12-NIC2','C-8','C-10'},
          'context': {'DC-01','F02','A2','R12','P-3','P-3-Port7','P-3-Port8','R13','A1','F01'},
          'physical': {'A2','R12'}, 'inspect': {'S-12','S-14'}},
 'sam': {'full': {'P-3','P-3-Port7','P-3-Port8','C-8','C-10','S-31','S-31-NIC1','S-31-NIC2'},
         'context': {'DC-01','F01','A1','R13','S-12','S-12-NIC1','S-12-NIC2','R12','A2','F02','F03','B3','R31'},
         'physical': {'A1','R13','B3','R31'}, 'inspect': {'P-3','S-31'}}
}
CHECKS = {
 'WO-1042': [
  {'id':'asset-tag','label':'Verify asset tag','expected':'INV-S-12','resource':'S-12'},
  {'id':'serial','label':'Verify serial number','expected':'AX-012','resource':'S-12'},
  {'id':'position','label':'Verify rack position','expected':'R12 · 12–13U','resource':'S-12'},
  {'id':'uplink-a','label':'Trace uplink A','expected':'NIC 1 → C-8 → P-3 / Port 7','resource':'S-12','origin_port':'S-12-NIC1'},
  {'id':'uplink-b','label':'Trace uplink B','expected':'NIC 2 → C-10 → P-3 / Port 8','resource':'S-12','origin_port':'S-12-NIC2'}],
 'WO-1043': [
  {'id':'port7','label':'Read cable label at port 7','expected':'C-8','resource':'P-3'},
  {'id':'port8','label':'Read cable label at port 8','expected':'C-10','resource':'P-3'}],
 'WO-1044': [
  {'id':'serial','label':'Verify serial number','expected':'BR-031','resource':'S-31'},
  {'id':'position','label':'Verify rack position','expected':'R31 · 22–23U','resource':'S-31'}]
}
TASKS = [
 ('WO-1042','S-12 refresh readiness','alex','S-12','tomorrow','Confirm the installed server and both uplinks before the refresh window.'),
 ('WO-1043','P-3 cable reconciliation','sam','P-3','tomorrow','Inspect ports 7 and 8. Record unreadable or mismatched cable labels.'),
 ('WO-1044','S-31 inventory verification','sam','S-31','today','Confirm the Boreal server identity and its rack position.')]

class Login(BaseModel):
    username: str
    password: str
class Assignment(BaseModel):
    username: Literal['alex','sam']
class PolicyChange(BaseModel):
    username: Literal['alex','sam']
    rack: str
    revoked: bool
class Observation(BaseModel):
    id: str = Field(min_length=10,max_length=100)
    check_id: str
    verdict: Literal['match','mismatch','unable']
    actual: str = Field(default='', max_length=1000)
    note: str = Field(default='', max_length=2000)
    observed_at: str = Field(max_length=80)
class Submission(BaseModel):
    package_id: str
    observations: list[Observation] = Field(min_length=1,max_length=50)
class PackageConfirmation(BaseModel):
    sha256: str = Field(min_length=64,max_length=64)

def short(uri): return str(uri).rsplit('/',1)[-1]
def password_hash(password,salt): return hashlib.pbkdf2_hmac('sha256',password.encode(),salt.encode(),150000).hex()

def create_app(db_path=None):
    path=Path(db_path or os.getenv('FIELDSCOPE_DB',ROOT/'data'/'fieldscope.sqlite'))
    path.parent.mkdir(parents=True,exist_ok=True)
    @contextmanager
    def db():
        conn=sqlite3.connect(path);conn.row_factory=sqlite3.Row
        try:
            yield conn
            conn.commit()
        finally: conn.close()
    with db() as c:
        c.executescript('''
        CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt TEXT,hash TEXT);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,username TEXT,expires REAL);
        CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY,title TEXT,owner TEXT,target TEXT,day TEXT,description TEXT,version INTEGER DEFAULT 1);
        CREATE TABLE IF NOT EXISTS state(key TEXT PRIMARY KEY,value INTEGER);
        CREATE TABLE IF NOT EXISTS revoked(username TEXT,rack TEXT,PRIMARY KEY(username,rack));
        CREATE TABLE IF NOT EXISTS packages(id TEXT PRIMARY KEY,owner TEXT,task TEXT,document TEXT);
        CREATE TABLE IF NOT EXISTS package_confirmations(package TEXT PRIMARY KEY,received REAL);
        CREATE TABLE IF NOT EXISTS observations(id TEXT PRIMARY KEY,owner TEXT,task TEXT,package TEXT,check_id TEXT,payload TEXT,status TEXT,received REAL);
        ''')
        for user in ACCOUNTS:
            salt=secrets.token_hex(16)
            c.execute('INSERT OR IGNORE INTO users VALUES(?,?,?)',(user,salt,password_hash(PASSWORD,salt)))
        c.executemany('INSERT OR IGNORE INTO tasks(id,title,owner,target,day,description) VALUES(?,?,?,?,?,?)',TASKS)
        c.execute("INSERT OR IGNORE INTO state VALUES('policy',1)")
    graph=Graph()
    source=ROOT/'inventory.ttl'
    if source.exists(): graph.parse(source,format='turtle')
    else: graph=inventory()
    graph=application_graph(graph)
    app=FastAPI(title='FieldScope API',version='0.1.0')
    app.state.db=db;app.state.graph=graph

    @app.middleware('http')
    async def headers(request,call_next):
        if request.url.path.startswith('/api/') and request.method not in ('GET','HEAD','OPTIONS'):
            if request.headers.get('x-fieldscope') != '1':
                return Response('Same-origin application header required',status_code=403)
        response=await call_next(request)
        if request.url.path.startswith('/api/'):
            response.headers['Cache-Control']='no-store'
        response.headers['X-Content-Type-Options']='nosniff'
        response.headers['Referrer-Policy']='same-origin'
        return response
    def identity(request:Request):
        with db() as c:
            row=c.execute('SELECT username FROM sessions WHERE token=? AND expires>?',(request.cookies.get('fieldscope_session',''),time.time())).fetchone()
        if not row: raise HTTPException(401,'Please sign in online.')
        expected=request.headers.get('x-fieldscope-user')
        if expected and expected != row['username']:raise HTTPException(409,'Another tab changed the signed-in account. Reopen the app before continuing.')
        return row['username']
    def manager(user=Depends(identity)):
        if user!='morgan':raise HTTPException(403,'Facility manager permission required.')
        return user
    def profile(user):
        name,title,role=ACCOUNTS[user]
        return {'id':user,'name':name,'title':title,'role':role}
    def ancestors(key):
        out=set();todo=[FS[key]]
        while todo:
            node=todo.pop()
            for pred in (V.locatedIn,V.partOf):
                for parent in graph.objects(node,pred):
                    if short(parent) not in out:
                        out.add(short(parent));todo.append(parent)
        return out
    def permitted(user,target,c):
        if user=='morgan':return True
        grants=GRANTS[user]
        path=ancestors(target)
        required={x for x in path if (FS[x],RDF.type,V.Rack) in graph or (FS[x],RDF.type,V.Area) in graph}
        revoked={r[0] for r in c.execute('SELECT rack FROM revoked WHERE username=?',(user,))}
        return target in grants['inspect'] and required<=grants['physical'] and not (path & revoked)
    def task(c,task_id,user):
        row=c.execute('SELECT * FROM tasks WHERE id=?',(task_id,)).fetchone()
        if not row:raise HTTPException(404,'Work order not found.')
        if user!='morgan' and row['owner']!=user:raise HTTPException(403,'Work order is not assigned to you.')
        return dict(row)
    def scope(user,target):
        grants=GRANTS[user];allowed=grants['full']|grants['context']
        nodes={target}
        # Seed only the task target; expand ports, their cables, and authorized endpoints.
        ports={short(p) for p in graph.subjects(V.partOf,FS[target])} & allowed
        nodes|=ports
        cables={short(c) for p in ports for c in graph.subjects(V.endpoint,FS[p])} & allowed
        nodes|=cables
        for cable in cables:
            nodes|={short(p) for p in graph.objects(FS[cable],V.endpoint)} & allowed
        for node in list(nodes):nodes |= ancestors(node) & allowed
        nodes &= allowed
        result=Graph();result.bind('fs',FS);result.bind('v',V)
        context_predicates={RDF.type,RDFS.label,V.locatedIn,V.partOf}
        for key in sorted(nodes):
            for s,p,o in graph.triples((FS[key],None,None)):
                if key not in grants['full'] and p not in context_predicates:continue
                if isinstance(o,URIRef) and str(o).startswith(str(FS)) and short(o) not in nodes:continue
                result.add((s,p,o))
        return result
    def physical_access(user,key,c):
        chain=ancestors(key)|{key}
        required={x for x in chain if (FS[x],RDF.type,V.Rack) in graph or (FS[x],RDF.type,V.Area) in graph}
        revoked={r[0] for r in c.execute('SELECT rack FROM revoked WHERE username=?',(user,))}
        return bool(required) and required<=GRANTS[user]['physical'] and not bool(chain & revoked)
    def graph_json(g):
        nodes=[];edges=[]
        for s in sorted(set(g.subjects(RDF.type,None)),key=str):
            props={short(p):str(o) for p,o in g.predicate_objects(s) if not isinstance(o,URIRef)}
            nodes.append({'id':short(s),'uri':str(s),'kind':short(g.value(s,RDF.type)), 'label':str(g.value(s,RDFS.label)), 'properties':props})
        for s,p,o in g:
            if isinstance(o,URIRef) and str(o).startswith(str(FS)):
                edges.append({'source':short(s),'target':short(o),'relation':short(p)})
        return {'nodes':nodes,'edges':sorted(edges,key=lambda x:(x['source'],x['relation'],x['target']))}
    def package(c,t,user,save=False):
        if not permitted(user,t['target'],c):raise HTTPException(403,'Current inspection or physical access permission does not cover this task.')
        selected=scope(user,t['target'])
        doc={'id':str(uuid4()),'user_id':user,'task_id':t['id'],'target':t['target'],
             'title':t['title'],'description':t['description'],'checks':CHECKS[t['id']],
             'inventory_version':1,'policy_version':c.execute("SELECT value FROM state WHERE key='policy'").fetchone()[0],
             'schema_version':1,'task_version':t['version'],'issued_at':time.time(),
             'ttl':selected.serialize(format='turtle'),'graph':graph_json(selected)}
        doc['sha256']=hashlib.sha256(doc['ttl'].encode()).hexdigest()
        doc['scope_manifest']={n['id']:{
            'visibility':'full' if n['id'] in GRANTS[user]['full'] else 'context',
            'physical_access':physical_access(user,n['id'],c),
            'inspection_target':n['id']==t['target'],
            'reason':('Assigned inspection target' if n['id']==t['target'] else
                      'Location context for included equipment' if n['kind'] in ('Building','Floor','Area','Rack') else
                      'Authorized connection context for the assigned target')
        } for n in doc['graph']['nodes']}
        if save:c.execute('INSERT INTO packages VALUES(?,?,?,?)',(doc['id'],user,t['id'],json.dumps(doc)))
        return doc

    @app.post('/api/login')
    def login(body:Login,response:Response):
        with db() as c:
            row=c.execute('SELECT * FROM users WHERE name=?',(body.username,)).fetchone()
            if not row or not hmac.compare_digest(password_hash(body.password,row['salt']),row['hash']):raise HTTPException(401,'Incorrect demo username or password.')
            token=secrets.token_urlsafe(32)
            c.execute('INSERT INTO sessions VALUES(?,?,?)',(token,body.username,time.time()+86400))
        response.set_cookie('fieldscope_session',token,httponly=True,samesite='strict',secure=os.getenv('FIELDSCOPE_SECURE_COOKIE')=='1',max_age=86400)
        return profile(body.username)
    @app.post('/api/logout')
    def logout(request:Request,response:Response):
        with db() as c:c.execute('DELETE FROM sessions WHERE token=?',(request.cookies.get('fieldscope_session',''),))
        response.delete_cookie('fieldscope_session')
        return {'ok':True}
    @app.get('/api/me')
    def me(user=Depends(identity)):return profile(user)
    @app.get('/api/tasks')
    def tasks(user=Depends(identity)):
        with db() as c:
            rows=c.execute('SELECT * FROM tasks ORDER BY id').fetchall() if user=='morgan' else c.execute('SELECT * FROM tasks WHERE owner=? ORDER BY id',(user,)).fetchall()
            result=[]
            for r in rows:
                t=dict(r);t['checks']=CHECKS[t['id']];t['eligible']=permitted(t['owner'],t['target'],c)
                t['submitted_checks']=c.execute("SELECT COUNT(DISTINCT check_id) FROM observations WHERE task=?",(t['id'],)).fetchone()[0]
                t['owner_name']=ACCOUNTS[t['owner']][0]
                result.append(t)
            return result
    @app.post('/api/tasks/{task_id}/package')
    def export(task_id:str,user=Depends(identity)):
        if user=='morgan':raise HTTPException(400,'Use the manager preview; field packages belong to their assignee.')
        with db() as c:return package(c,task(c,task_id,user),user,True)
    @app.get('/api/admin/tasks/{task_id}/preview')
    def preview(task_id:str,user=Depends(manager)):
        with db() as c:
            t=task(c,task_id,user)
            return package(c,t,t['owner'])
    @app.get('/api/admin/inventory')
    def full_graph(user=Depends(manager)):return graph_json(graph)
    @app.get('/api/admin/graph-snapshot')
    def manager_snapshot(user=Depends(manager)):
        ttl=graph.serialize(format='turtle')
        return {'id':str(uuid4()),'user_id':user,'task_id':'FACILITY','target':'DC-01',
                'title':'Facility knowledge graph','description':'Manager-authorized inventory snapshot',
                'checks':[],'inventory_version':1,'policy_version':0,'schema_version':1,'task_version':0,
                'issued_at':time.time(),'ttl':ttl,'sha256':hashlib.sha256(ttl.encode()).hexdigest(),'graph':graph_json(graph)}
    @app.get('/api/admin/packages')
    def issued_packages(user=Depends(manager)):
        with db() as c:
            return [{**json.loads(r['document']),'owner_name':ACCOUNTS[r['owner']][0],
                     'device_confirmed_at':r['confirmed'],
                     'received_observations':r['observations']} for r in c.execute('''
                     SELECT p.*,pc.received AS confirmed,
                     (SELECT count(*) FROM observations o WHERE o.package=p.id) AS observations
                     FROM packages p LEFT JOIN package_confirmations pc ON pc.package=p.id
                     ORDER BY p.rowid DESC''')]
    @app.post('/api/packages/{package_id}/confirm')
    def confirm_package(package_id:str,body:PackageConfirmation,user=Depends(identity)):
        with db() as c:
            row=c.execute('SELECT * FROM packages WHERE id=?',(package_id,)).fetchone()
            if not row or row['owner']!=user:raise HTTPException(403,'Package does not belong to this user.')
            if json.loads(row['document'])['sha256']!=body.sha256:raise HTTPException(409,'Package checksum differs.')
            c.execute('INSERT OR IGNORE INTO package_confirmations VALUES(?,?)',(package_id,time.time()))
            return {'received_at':c.execute('SELECT received FROM package_confirmations WHERE package=?',(package_id,)).fetchone()[0]}
    @app.get('/api/admin/people')
    def people(user=Depends(manager)):
        with db() as c:
            return [{**profile(u),'grants':{k:sorted(v) for k,v in GRANTS[u].items()},'revoked':[r[0] for r in c.execute('SELECT rack FROM revoked WHERE username=?',(u,))]} for u in GRANTS]
    @app.post('/api/admin/policy')
    def policy(body:PolicyChange,user=Depends(manager)):
        if body.rack not in GRANTS[body.username]['physical'] or not (FS[body.rack],RDF.type,V.Rack) in graph:raise HTTPException(400,'Unknown rack grant.')
        with db() as c:
            if body.revoked:c.execute('INSERT OR IGNORE INTO revoked VALUES(?,?)',(body.username,body.rack))
            else:c.execute('DELETE FROM revoked WHERE username=? AND rack=?',(body.username,body.rack))
            c.execute("UPDATE state SET value=value+1 WHERE key='policy'")
        return {'ok':True}
    @app.post('/api/admin/tasks/{task_id}/assign')
    def assign(task_id:str,body:Assignment,user=Depends(manager)):
        with db() as c:
            t=task(c,task_id,user)
            if not permitted(body.username,t['target'],c):raise HTTPException(403,'Assignee lacks the required area, rack, or inspection permission.')
            c.execute('UPDATE tasks SET owner=?,version=version+1 WHERE id=?',(body.username,task_id))
        return {'ok':True}
    @app.post('/api/submissions')
    def submit(body:Submission,user=Depends(identity)):
        with db() as c:
            c.execute('BEGIN IMMEDIATE')
            row=c.execute('SELECT * FROM packages WHERE id=?',(body.package_id,)).fetchone()
            if not row or row['owner']!=user:raise HTTPException(403,'Package does not belong to this user.')
            p=json.loads(row['document']);t=dict(c.execute('SELECT * FROM tasks WHERE id=?',(row['task'],)).fetchone())
            check_ids={x['id'] for x in p['checks']}
            if any(x.check_id not in check_ids for x in body.observations):raise HTTPException(422,'Observation is outside this package.')
            if len({x.id for x in body.observations})!=len(body.observations):raise HTTPException(422,'Duplicate observation IDs in request.')
            stale=(t['owner']!=user or t['version']!=p['task_version'] or not permitted(user,t['target'],c) or c.execute("SELECT value FROM state WHERE key='policy'").fetchone()[0]!=p['policy_version'])
            status='review_pending' if stale else 'submitted'
            receipts=[]
            for obs in body.observations:
                payload=json.dumps(obs.model_dump(),sort_keys=True)
                existing=c.execute('SELECT * FROM observations WHERE id=?',(obs.id,)).fetchone()
                if existing:
                    if existing['owner']!=user or existing['package']!=body.package_id or existing['payload']!=payload:raise HTTPException(409,'Observation ID was already used with different content.')
                    receipts.append({'id':obs.id,'status':existing['status'],'received_at':existing['received']});continue
                received=time.time()
                c.execute('INSERT INTO observations VALUES(?,?,?,?,?,?,?,?)',(obs.id,user,t['id'],body.package_id,obs.check_id,payload,status,received))
                receipts.append({'id':obs.id,'status':status,'received_at':received})
            return {'receipts':receipts}
    @app.get('/api/admin/results')
    def results(user=Depends(manager)):
        with db() as c:return [{**dict(r),'observation':json.loads(r['payload'])} for r in c.execute('SELECT * FROM observations ORDER BY received DESC')]

    dist=ROOT.parent/'frontend'/'dist'
    if dist.exists():
        app.mount('/assets',StaticFiles(directory=dist/'assets'),name='assets')
        @app.get('/{file_path:path}')
        def frontend(file_path:str):
            if file_path.startswith('api/'):raise HTTPException(404)
            candidate=(dist/file_path).resolve()
            if candidate.is_relative_to(dist.resolve()) and candidate.is_file():return FileResponse(candidate)
            return FileResponse(dist/'index.html',headers={'Cache-Control':'no-cache'})
    return app

app=create_app()
