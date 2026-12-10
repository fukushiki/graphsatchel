# Reviewer walkthrough

[Quick start](../README.md) · [Japanese setup](LOCAL_SETUP_JA.md) · [Verification record](verification.md)

## Start

With Node.js 22.6+ and Python 3.11+, run `npm run setup`, `npm run build`, then `npm run dev` from the repository root. Open http://localhost:3000. First-time installation needs internet; the basic workflow needs no cloud account or model download.

For a narrated orientation, open `/story.html` or `/story.ja.html`. Each has the selected short concept movie and two walkthroughs. The videos are optional guidance; the interactive app is the demonstration.

## Alex: take the equipment knowledge into the field

1. Select **Start Alex’s demo**, then the Server S-12 job **WO-1042**.
2. Choose **Prepare for offline use**. Wait for **Local graph verified**. Readiness requires actual Relate import, OPFS close/reopen and graph readback, not just a completed download.
3. Select **Simulate offline**, reload and reopen the job. This is an explicitly labeled simulation. All of the remaining field actions use the saved graph.
4. Complete the five checks: asset tag, serial number, rack position, uplink A and uplink B. Reveal each saved reference and compare it. Choose **Matches**, then **Save observation**. Saving advances to the next unchecked item.
5. For uplink A, read the tag and connect the schematic endpoint reference: **NIC 1 → C-8 → P-3 / Port 7**. Uplink B is **NIC 2 → C-10 → Port 8**. These fictional scenes illustrate comparison with the graph; they do not control or measure real equipment.
6. Open **Local graph** / **Ask & evidence**. Use direct questions such as **Where is it?** or **What connects to it?** to read actual Relate relationships without preparing Gemma.
7. Reconnect and choose **Sync results**. Five server receipts should reduce five pending observations to zero.

To repeat, use **Restart demo**. It starts another local attempt while retaining earlier observations. New attempts add evidence, so do not expect a lifetime total of five after repeating.

## Morgan: review the scope and returned evidence

Switch role to **Morgan**. Tabs in one browser profile share a login; use separate profiles for simultaneous demonstrations.

- **Check Alex's scope:** compare the whole inventory with the work-order preview. The server exports 15 of 50 resources for this job. S-14 is irrelevant; S-20/R14 and C-99/port 9 are excluded by the scope and permissions.
- **Check saved copies:** select Alex's issued copy. **Device save confirmed** is separate from a preview or issued package; it follows the client's successful local readback and package save. It is a client report, not remote attestation.
- **Read returned results:** read the synced five checks. The evidence does not automatically update the inventory. A mismatch or unreadable label remains an observation; changed authority can send it to review.

The manager does not manually handcraft a TTL file in this workflow. The server starts from the assigned work order and server-owned permissions, traverses permitted location/component/connection relationships, and serializes the scoped Turtle package. Preview and device preparation are separate actions.

## What to assess

- The same permitted equipment relationships can be inspected in the central view and queried on the field device.
- Preparation proves durable local storage before marking a package ready; failed refreshes preserve previously completed packages.
- Local observations survive reload; retries do not duplicate receipts; only a server receipt clears pending state.
- The scope is enforced in the serialized export, including property visibility and forbidden connections.

A stronger desktop offline check prepares the app/package, stops the server, reloads, queries and saves offline, then restarts and syncs. Keep the same browser origin and profile. localhost and 127.0.0.1 have separate storage.

## Implemented scope and limits

The runtime uses actual Relate WASM in a dedicated worker with OPFS, a fixed RDF-to-property-graph mapping, explicit graph queries, and server-side RDFLib policy traversal. General OWL reasoning, NL2SPARQL, live Redfish/BMC control, automatic inventory mutation and a manager approval workflow are not implemented. The optional Gemma path needs a separate model download and is unnecessary for this review.

All accounts and equipment are fictional. Physical iPad installation, hardware airplane-mode restart and Docker have not been verified. Desktop browser checks and automated tests are recorded in [verification.md](verification.md).
