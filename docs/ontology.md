# REC, Brick and Redfish application profile

GraphSatchel uses **REC for spaces, Brick for building equipment, and a small
GraphSatchel extension for IT assets and inspection work**. Redfish is a supported
upstream snapshot format, rather than a second ontology. Relate remains the
offline query engine for the task-scoped projection of this graph.

## Source model and compatibility

`backend/inventory.ttl` is the authoritative fictional inventory. Regenerate it
with `.venv/bin/python -m backend.seed`. `backend/ontology.ttl` documents the
custom classes and their standard parents; it is not downloaded or evaluated by
the browser. No online ontology imports or OWL inference are required.

| Source RDF | Application/Relate version-1 projection |
| --- | --- |
| `rec:Building`, `rec:Level`, `rec:Zone` | `Building`, `Floor`, `Area` |
| `brick:ICT_Rack` | `Rack` |
| `v:Server`, `v:PatchPanel` (subclasses of `brick:Equipment`) | `Server`, `PatchPanel` |
| `v:Port`, `v:Cable` (subclasses of `rec:Asset`) | `Port`, `Cable` |
| Space `rec:isPartOf` containing space | `locatedIn` |
| Rack `rec:locatedIn` area | `locatedIn` |
| Equipment `v:mountedIn` rack | `locatedIn` |
| Port `brick:isPartOf` equipment | `partOf` |
| Cable `v:endpoint` port | `endpoint` |

An area is a `rec:Zone`, not an assertion that it is an enclosed room. A rack is
an asset, not a REC Space, so server mounting uses `v:mountedIn`. A network port
is a physical connector, not a Brick telemetry `Point`. Cable endpoints describe
connectivity, not cable routing or traffic direction. Rack spans remain the
existing one-based human-facing strings such as `12–13U`.

`backend/ontology.py:application_graph()` projects the canonical source into the
existing application vocabulary **before** server-side permission and task
scoping. The scoped Turtle still uses the version-1 vocabulary consumed by the
Relate worker. Existing prepared packages, OPFS stores, selection logic and
append-only observations therefore keep their contract. Legacy V-only source
inventories can also be read. The migration's projected 295 triples were checked
against the previous inventory and were identical as an RDF graph.

This is a documented application profile, not a claim of complete Brick/REC
SHACL conformance or arbitrary RDF/OWL support. No `owl:equivalentClass` is
asserted between a Redfish ComputerSystem and a physical inspection asset.

## Redfish is an ingestion boundary

Redfish publishes JSON resources with CSDL, JSON Schema and OpenAPI schema
definitions. Those resources can be translated into RDF with an explicit mapping;
they do not become RDF simply by using `@odata.id` or by renaming JSON fields.
GraphSatchel does not invent a supposedly official Redfish RDF namespace.

The implemented adapter, `backend/redfish.py:enrich_inventory()`, accepts an
offline array of Redfish resource objects and returns a **candidate** central RDF
graph. It supports this narrow subset:

| Redfish input | RDF result |
| --- | --- |
| ComputerSystem mapped to an existing `v:Server` | Enrich `v:serial`, `v:model`, `v:assetTag` when supplied |
| Port mapped to an existing `v:Port` | Resolve its identity; retain existing component ownership |
| Cable mapped to an existing `v:Cable` | Replace `v:endpoint` from exactly one `Links.UpstreamPorts` and one `Links.DownstreamPorts` reference |
| Resource's absolute source URI | Central-only `prov:wasDerivedFrom` provenance |

An explicit identity map resolves **service URI + resource path** to existing
inventory IDs. Vendor `Id` or display names alone are not identities across BMCs.
The adapter does not infer port ownership from path spelling, invent missing
remote ports, or create permission grants. Unsupported resource types, missing
cable sides, unresolved/wrong-kind identities, duplicate target assets and
cross-service links reject the candidate without mutating the input inventory.
An omitted property means unknown, not disconnected. Source provenance is
excluded from the application projection, so BMC URIs do not leak into field
packages. All other information still passes through the existing scope policy.

For example, an identity map can contain:

```json
{
  "https://bmc.demo.invalid/redfish/v1/Systems/1": "S-12",
  "https://bmc.demo.invalid/redfish/v1/Ports/a": "S-12-NIC1",
  "https://bmc.demo.invalid/redfish/v1/Ports/b": "P-3-Port7",
  "https://bmc.demo.invalid/redfish/v1/Cables/8": "C-8"
}
```

The resource paths above are illustrative; use the service's actual URIs. Given
downloaded fictional resource objects and a reviewed identity map:

```sh
.venv/bin/python -m backend.redfish snapshot.json \
  --identity-map identities.json \
  --service-uri https://bmc.demo.invalid/ \
  --inventory backend/inventory.ttl \
  --output /tmp/redfish-candidate.ttl
```

The command refuses to overwrite an existing output. It does not fetch data,
change the running inventory, or send management commands. Review the candidate
before adopting it as a central inventory. The synthetic seed remains the demo
source; no live Redfish service is connected.

## Deliberately outside the adapter

- Rack placement: Redfish `Location.Placement.RackOffset` starts at **0**.
  Converting it to a UI U-span also requires known units and equipment height.
  Neither the rack span nor location is inferred by this adapter.
- Chassis and ComputerSystem are different Redfish resources. Their association,
  shared enclosures, patch panels, fabric Endpoints, multi-ended cables and
  cross-service reconciliation require additional mappings.
- Missing cable inventory in a device's Redfish implementation cannot establish
  the remote connection. Preserve an unknown result rather than inventing it.
- Work-order expected values remain a separately issued inspection baseline;
  importing inventory does not rewrite checks, permissions or observations.
- Formal ontology validation, live BMC authentication/discovery and target-device
  testing are not included in this change.

## Primary references

- [Brick and REC integration](https://docs.brickschema.org/extra/brick-rec.html):
  Brick location classes were deprecated in favor of REC from Brick 1.4.
- [Brick equipment definitions](https://github.com/BrickSchema/Brick/blob/master/bricksrc/equipment.py)
  and [REC Level](https://dev.realestatecore.io/ontology/Space/Architecture/Level/Level).
- [DMTF Redfish publications](https://github.com/DMTF/Redfish-Publications): schema formats.
- [Redfish Resource and Schema Guide, 2022.2](https://redfish.dmtf.org/schemas/DSP2046_2022.2.html):
  ComputerSystem, Port and Cable properties used by this narrow adapter.
- [Redfish Data Model, 2025.2](https://redfish.dmtf.org/schemas/v1/DSP0268_2025.2.html):
  zero-based RackOffset and rack unit definitions.
