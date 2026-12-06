from copy import deepcopy
from pathlib import Path

import pytest
from rdflib import Graph, Literal, RDF
from rdflib.compare import isomorphic

from backend.ontology import FS, V, REC, BRICK, application_graph
from backend.redfish import enrich_inventory, PROV
from backend.seed import inventory
from backend.tests.test_workflow import client, package
from backend.app import create_app


def test_canonical_inventory_and_legacy_contract():
    graph = inventory()
    assert isomorphic(graph, Graph().parse(Path('backend/inventory.ttl')))
    assert (FS['F02'], RDF.type, REC.Level) in graph
    assert (FS['F02'], REC.isPartOf, FS['DC-01']) in graph
    assert (FS['R12'], RDF.type, BRICK.ICT_Rack) in graph
    assert (FS['R12'], REC.locatedIn, FS['A2']) in graph
    assert (FS['S-12'], V.mountedIn, FS['R12']) in graph
    assert (FS['S-12-NIC1'], BRICK.isPartOf, FS['S-12']) in graph
    projected = application_graph(graph)
    assert (FS['F02'], RDF.type, V.Floor) in projected
    assert (FS['F02'], V.locatedIn, FS['DC-01']) in projected
    assert (FS['S-12'], V.locatedIn, FS['R12']) in projected
    assert isomorphic(projected, application_graph(projected))
    Graph().parse('backend/ontology.ttl')


def snapshot():
    service = 'https://bmc.demo.invalid/'
    paths = ['/redfish/v1/Systems/1', '/redfish/v1/Ports/a',
             '/redfish/v1/Ports/b', '/redfish/v1/Cables/8']
    identities = dict(zip([service.rstrip('/') + p for p in paths],
                          ['S-12', 'S-12-NIC1', 'P-3-Port8', 'C-8']))
    records = [
        {'@odata.id': paths[0], '@odata.type': '#ComputerSystem.v1_20_0.ComputerSystem',
         'SerialNumber': 'RF-DEMO-NEW', 'Model': 'Redfish demo model'},
        {'@odata.id': paths[1], '@odata.type': '#Port.v1_7_0.Port'},
        {'@odata.id': paths[3], '@odata.type': '#Cable.v1_2_0.Cable', 'Links': {
            'UpstreamPorts': [{'@odata.id': paths[1]}],
            'DownstreamPorts': [{'@odata.id': paths[2]}]}},
    ]
    return service, identities, records


def test_redfish_enrichment_reaches_scoped_packages_without_provenance_leaks(tmp_path):
    graph = inventory()
    service, identities, records = snapshot()
    candidate = enrich_inventory(graph, records, identities, service)
    assert graph.value(FS['S-12'], V.serial) == Literal('AX-012')
    assert candidate.value(FS['S-12'], V.serial) == Literal('RF-DEMO-NEW')
    assert set(candidate.objects(FS['C-8'], V.endpoint)) == {FS['S-12-NIC1'], FS['P-3-Port8']}
    assert list(candidate.objects(FS['C-8'], PROV.wasDerivedFrom))
    # Omitted rack placement/port ownership do not overwrite the central inventory.
    assert (FS['S-12'], V.mountedIn, FS['R12']) in candidate
    assert (FS['S-12-NIC1'], BRICK.isPartOf, FS['S-12']) in candidate
    app = create_app(tmp_path/'test.sqlite')
    projected = application_graph(candidate)
    app.state.graph.remove((None, None, None))
    app.state.graph += projected
    doc = package(client(app, 'alex'))
    assert 'RF-DEMO-NEW' in doc['ttl']
    assert {'source': 'C-8', 'relation': 'endpoint', 'target': 'P-3-Port8'} in doc['graph']['edges']
    assert {'source': 'C-8', 'relation': 'endpoint', 'target': 'P-3-Port7'} not in doc['graph']['edges']
    for excluded in ('bmc.demo.invalid', 'wasDerivedFrom', 'S-14', 'S-20', 'R14', 'C-99', 'P-3-Port9'):
        assert excluded not in doc['ttl']


@pytest.mark.parametrize('fault', ['unknown', 'missing', 'cross-service', 'wrong-kind', 'duplicate', 'unsupported'])
def test_redfish_rejects_ambiguous_or_partial_input_atomically(fault):
    graph = inventory()
    before = deepcopy(graph)
    service, identities, records = snapshot()
    cable = records[-1]
    if fault == 'unknown':
        cable['Links']['DownstreamPorts'][0]['@odata.id'] = '/redfish/v1/Ports/unknown'
    elif fault == 'missing':
        del cable['Links']['DownstreamPorts']
    elif fault == 'cross-service':
        cable['Links']['DownstreamPorts'][0]['@odata.id'] = 'https://other.invalid/Ports/b'
    elif fault == 'wrong-kind':
        identities[service.rstrip('/') + '/redfish/v1/Ports/b'] = 'R12'
    elif fault == 'duplicate':
        records.append(deepcopy(records[0]))
    else:
        cable['@odata.type'] = '#Chassis.v1_0_0.Chassis'
    with pytest.raises(ValueError):
        enrich_inventory(graph, records, identities, service)
    assert isomorphic(graph, before)
