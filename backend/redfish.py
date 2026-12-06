"""Narrow, offline Redfish snapshot -> central RDF enrichment adapter.

No service discovery, network fetches, control actions, permission inference or
automatic inventory writes. Identity resolution is explicit and service-scoped.
"""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from rdflib import Graph, Literal, RDF, Namespace, URIRef
from .ontology import FS, V

PROV = Namespace('http://www.w3.org/ns/prov#')
RESOURCE_KINDS = {'ComputerSystem': V.Server, 'Port': V.Port, 'Cable': V.Cable}
FIELDS = {'SerialNumber': V.serial, 'Model': V.model, 'AssetTag': V.assetTag}


def enrich_inventory(inventory: Graph, records: list[dict], identities: dict[str, str],
                     service_uri: str) -> Graph:
    """Return a candidate graph, leaving the input unchanged on success or error.

    Map absolute source resource URIs to existing inventory IDs. Unknown objects,
    partial cable endpoints and unsupported types are rejected, not guessed.
    """
    service = urlsplit(service_uri)
    if service.scheme != 'https' or not service.netloc or service.username or service.password:
        raise ValueError('Use a credential-free HTTPS service URI')
    if not isinstance(records, list) or not isinstance(identities, dict):
        raise ValueError('Expected a resource array and an identity map')

    def resource_uri(path):
        if not isinstance(path, str) or not path:
            raise ValueError('Missing Redfish resource URI')
        uri = urljoin(service_uri, path)
        parsed = urlsplit(uri)
        if (parsed.scheme, parsed.netloc) != (service.scheme, service.netloc):
            raise ValueError('Cross-service resource reference')
        return uri

    def resolve(path, kind):
        uri = resource_uri(path)
        key = identities.get(uri)
        if not isinstance(key, str) or not key or (FS[key], RDF.type, kind) not in inventory:
            raise ValueError('Unresolved or incompatible inventory identity')
        return FS[key], URIRef(uri)

    result = Graph()
    for prefix, namespace in inventory.namespaces():
        result.bind(prefix, namespace)
    result.bind('prov', PROV)
    result += inventory
    seen = set()
    for record in records:
        if not isinstance(record, dict) or not isinstance(record.get('@odata.type'), str):
            raise ValueError('Expected a typed Redfish resource object')
        match = re.fullmatch(r'#(ComputerSystem|Port|Cable)\.v1_\d+_\d+\.\1', record.get('@odata.type', ''))
        if not match:
            raise ValueError('Unsupported Redfish resource type')
        kind = match[1]
        subject, source = resolve(record.get('@odata.id'), RESOURCE_KINDS[kind])
        if subject in seen:
            raise ValueError('Multiple records resolve to one asset')
        seen.add(subject)
        for field, predicate in FIELDS.items():
            value = record.get(field)
            if value is not None:
                if not isinstance(value, str):
                    raise ValueError('Expected a string Redfish attribute')
                result.set((subject, predicate, Literal(value)))
        if kind == 'Cable':
            links = record.get('Links', {})
            if not isinstance(links, dict):
                raise ValueError('Expected Redfish Links object')
            # This profile supports two-ended point-to-point physical cables only.
            # Omitted properties mean unknown, never disconnected.
            endpoints = []
            for field in ('UpstreamPorts', 'DownstreamPorts'):
                refs = links.get(field)
                if not isinstance(refs, list) or len(refs) != 1 or not isinstance(refs[0], dict):
                    raise ValueError('Cable needs one explicit port on each side')
                endpoints.append(resolve(refs[0].get('@odata.id'), V.Port)[0])
            if endpoints[0] == endpoints[1]:
                raise ValueError('Cable endpoints must be distinct')
            result.remove((subject, V.endpoint, None))
            for endpoint in endpoints:
                result.add((subject, V.endpoint, endpoint))
        result.add((subject, PROV.wasDerivedFrom, source))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('snapshot', type=Path, help='JSON array of resource objects, not collection links')
    parser.add_argument('--identity-map', type=Path, required=True)
    parser.add_argument('--service-uri', required=True)
    parser.add_argument('--inventory', type=Path, default=Path(__file__).with_name('inventory.ttl'))
    parser.add_argument('--output', type=Path, required=True, help='New candidate TTL file for review')
    args = parser.parse_args()
    graph = enrich_inventory(Graph().parse(args.inventory, format='turtle'),
                             json.loads(args.snapshot.read_text()),
                             json.loads(args.identity_map.read_text()), args.service_uri)
    # Never replace the authoritative file implicitly.
    with args.output.open('x') as output:
        output.write(graph.serialize(format='turtle'))


if __name__ == '__main__':
    main()
