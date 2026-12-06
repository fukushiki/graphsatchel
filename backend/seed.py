"""Synthetic data only. Generates the authoritative RDF inventory used by the API."""
from pathlib import Path
from rdflib import Graph, Literal, RDF, RDFS
from .ontology import FS, V, REC, BRICK, KINDS

def inventory():
    g = Graph()
    g.bind('fs', FS)
    g.bind('v', V)
    g.bind('rec', REC)
    g.bind('brick', BRICK)
    def add(key, kind, label, parent=None, tenant=None, **props):
        s = FS[key]
        g.add((s, RDF.type, KINDS[kind])); g.add((s, RDFS.label, Literal(label)))
        if parent:
            relation = REC.isPartOf if kind in ('Floor', 'Area') else REC.locatedIn
            if kind in ('Server', 'PatchPanel'):
                relation = V.mountedIn
            g.add((s, relation, FS[parent]))
        if tenant: g.add((s, V.tenant, Literal(tenant)))
        for k, value in props.items(): g.add((s, V[k], Literal(value)))
        return s
    add('DC-01','Building','Harbor Data Center', address='Fictional demonstration facility')
    for n, label in [(1,'Operations & interconnect'),(2,'Compute halls'),(3,'Customer suites'),(4,'Expansion floor')]:
        add(f'F{n:02}', 'Floor', f'Level {n:02} · {label}', 'DC-01', number=n)
    for key, floor, tenant, label in [
        ('A1','F01','Shared','Shared interconnect'), ('A2','F02','Aster','Aster compute'),
        ('B2','F02','Boreal','Boreal storage'), ('B3','F03','Boreal','Boreal compute'),
        ('A4','F04','Aster','Aster expansion'), ('C4','F04','Cobalt','Cobalt research')]:
        add(key, 'Area', label, floor, tenant, networkPolicy='No wireless communication')
    for rack, area, tenant in [('R12','A2','Aster'),('R14','A2','Aster'),('R21','B2','Boreal'),('R31','B3','Boreal'),('R41','A4','Aster'),('R44','C4','Cobalt'),('R13','A1','Shared')]:
        add(rack,'Rack',rack,area,tenant,capacity='42U')
    specs=[('S-12','R12','Aster','AX-012','12–13U'),('S-14','R12','Aster','AX-014','16–17U'),
      ('S-20','R14','Aster','AX-020','20–21U'),('S-21','R21','Boreal','BR-021','10–11U'),
      ('S-31','R31','Boreal','BR-031','22–23U'),('S-41','R41','Aster','AX-041','14–15U'),
      ('S-44','R44','Cobalt','CB-044','18–19U')]
    for key,rack,tenant,serial,unit in specs:
        add(key,'Server',key,rack,tenant,serial=serial,rackUnit=unit,model='Atlas R740',assetTag=f'INV-{key}')
        for n in [1,2]:
            port=add(f'{key}-NIC{n}','Port',f'{key} · NIC {n}',None,tenant,speed='10 GbE')
            g.add((port,BRICK.isPartOf,FS[key]))
    add('P-3','PatchPanel','P-3','R13','Shared',model='Fiber panel 24')
    for p in [7,8,9]:
        port=add(f'P-3-Port{p}','Port',f'P-3 · Port {p}',None,'Shared')
        g.add((port,BRICK.isPartOf,FS['P-3']))
    for cable,source,dest in [('C-8','S-12-NIC1','P-3-Port7'),('C-10','S-12-NIC2','P-3-Port8'),('C-99','S-20-NIC1','P-3-Port9')]:
        c=add(cable,'Cable',cable,None,'Aster',cableType='OM4 fiber')
        g.add((c,V.endpoint,FS[source]));g.add((c,V.endpoint,FS[dest]))
    for tenant in ['Aster','Boreal','Cobalt']:
        add('ORG-'+tenant,'Customer',tenant)
    add('ORG-Harbor','Operator','Harbor Operations')
    g.add((FS['DC-01'],V.operatedBy,FS['ORG-Harbor']))
    for subject, _, tenant in list(g.triples((None,V.tenant,None))):
        if str(tenant)=='Shared':g.add((subject,V.operatedBy,FS['ORG-Harbor']))
        else:g.add((subject,V.servesCustomer,FS['ORG-'+str(tenant)]))
    return g

if __name__ == '__main__':
    inventory().serialize(Path(__file__).with_name('inventory.ttl'), format='turtle')
