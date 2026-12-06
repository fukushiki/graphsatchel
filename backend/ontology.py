"""Explicit REC/Brick application profile; no implicit OWL inference or imports."""
from rdflib import Graph, Namespace, RDF, RDFS, URIRef

FS = Namespace('https://fieldscope.example/id/')
V = Namespace('https://fieldscope.example/vocab/')
REC = Namespace('https://w3id.org/rec#')
BRICK = Namespace('https://brickschema.org/schema/Brick#')

KINDS = {
    'Building': REC.Building, 'Floor': REC.Level, 'Area': REC.Zone,
    'Rack': BRICK.ICT_Rack,
    'Server': V.Server, 'Port': V.Port, 'PatchPanel': V.PatchPanel,
    'Cable': V.Cable, 'Customer': V.Customer, 'Operator': V.Operator,
}
RELATIONS = {
    REC.isPartOf: V.locatedIn,  # Space -> containing space
    REC.locatedIn: V.locatedIn,  # Asset -> location/container
    BRICK.isPartOf: V.partOf,  # Physical equipment component
    V.mountedIn: V.locatedIn,  # Rack is an asset, not a REC Space
}


def application_graph(source: Graph) -> Graph:
    """Project supported RDF into the existing version-1 scope/Relate contract.

    Old V-only inventories are accepted. Standard class URIs are never sliced
    into arbitrary UI kinds. Ontology axioms and ingestion provenance stay central.
    """
    result = Graph()
    result.bind('fs', FS)
    result.bind('v', V)
    types = {uri: V[kind] for kind, uri in KINDS.items()}
    types.update({V[kind]: V[kind] for kind in KINDS})
    for subject in set(source.subjects(RDF.type, None)):
        if not str(subject).startswith(str(FS)):
            continue
        kinds = {types[t] for t in source.objects(subject, RDF.type) if t in types}
        if len(kinds) != 1:
            raise ValueError('Inventory resource must have one supported application kind')
        result.add((subject, RDF.type, kinds.pop()))
        for predicate, obj in source.predicate_objects(subject):
            if predicate == RDF.type:
                continue
            if predicate in RELATIONS:
                result.add((subject, RELATIONS[predicate], obj))
            elif predicate == RDFS.label or str(predicate).startswith(str(V)):
                result.add((subject, predicate, obj))
    # Do not manufacture resources from external references or schema declarations.
    resources = set(result.subjects(RDF.type, None))
    for s, p, o in list(result):
        if isinstance(o, URIRef) and str(o).startswith(str(FS)) and o not in resources:
            result.remove((s, p, o))
    return result
