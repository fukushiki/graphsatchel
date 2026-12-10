import { useState } from "react";
import type { Check, GraphData } from "./types";
import { resourceLabel } from "./presentation";
import { rackRange } from "./inspection-scene";
import "./identity-inspection.css";

type Resource = GraphData["nodes"][number];
/** A closer view of saved Relate properties, never a simulated sensor reading. */
export default function IdentityInspection({ target, rack, check }: {
  target: Resource; rack: Resource; check: Check;
}) {
  const [expanded, setExpanded] = useState(false);
  const mode = check.id;
  const serial = mode === "serial";
  const position = mode === "position";
  const value = target.properties[position ? "rackUnit" : serial ? "serial" : "assetTag"];
  const range = rackRange(target.properties.rackUnit);
  const high = range ? range[1] + 2 : 0;
  const low = range ? Math.max(1, range[0] - 2) : 0;
  const units = range ? Array.from({ length: high - low + 1 }, (_, i) => high - i) : [];
  const title = position ? "Rack position" : serial ? "Serial plate" : "Asset tag";
  const action = position ? "Highlight saved rack position" : serial ? "Pull out serial plate" : "Magnify asset tag";
  const available = !!value && (!position || !!range);
  return <section className={`identity-reference ${mode}`} data-expanded={expanded} aria-label={`${title} inspection reference`}>
    <div className="identity-equipment">
      <div className="identity-view-label"><span>{position ? resourceLabel(rack) : resourceLabel(target)}</span><small>{position ? "RACK DETAIL" : serial ? "IDENTIFICATION TAB" : "SERVER FRONT"}</small></div>
      {position ? <div className={`identity-position-rack ${expanded ? "highlighted" : ""}`}>
        {units.map((u, i) => <div key={u} className={`identity-position-row ${range && u >= range[0] && u <= range[1] ? "occupied" : ""}`} style={{ animationDelay: `${i * 65}ms` }}><span>{u}U</span><i/></div>)}
        {range && <button type="button" className="identity-installed-server" style={{ top: `${(high - range[1]) / units.length * 100}%`, height: `${(range[1] - range[0] + 1) / units.length * 100}%` }} onClick={() => setExpanded(!expanded)} aria-label="Highlight installed server" aria-pressed={expanded}><strong>{target.label}</strong><span>{expanded ? value : "Locate in rack ↗"}</span></button>}
        {!range && <p>Rack position not included</p>}
      </div> : <div className="identity-server-chassis">
        <div className="identity-server-top"/>
        <div className="identity-server-front"><div className="identity-vents"/><div className="identity-status-lights"><i/><i/><i/></div><button className={`identity-hardware-label ${serial ? "serial-tab" : "asset-sticker"}`} type="button" onClick={() => setExpanded(true)} disabled={!available} aria-label={action} aria-expanded={expanded} aria-controls={`identity-focus-${check.id}`}><span>{serial ? "SERIAL" : "ASSET TAG"}</span>{!serial && <div className="identity-barcode" aria-hidden="true"/>}<strong>{serial ? "Pull tab ↗" : value || "Not included"}</strong></button><span className="identity-chassis-caption">{target.properties.model || resourceLabel(target)}</span></div>
      </div>}
      {expanded && !position && <div className={`identity-focus-card ${serial ? "serial-focus" : "tag-focus"}`} id={`identity-focus-${check.id}`} role="region" aria-label={`Enlarged ${title.toLowerCase()} reference`}><div className="identity-focus-heading"><span>{serial ? "IDENTIFICATION PLATE" : "ASSET IDENTIFICATION"}</span><button type="button" aria-label="Close enlarged reference" onClick={() => setExpanded(false)} autoFocus>Close reference</button></div>{!serial && <div className="identity-barcode large" aria-hidden="true"/>}<strong>{value}</strong><dl><dt>Equipment</dt><dd>{resourceLabel(target)}</dd>{serial && <><dt>Model</dt><dd>{target.properties.model || "Not included"}</dd></>}<dt>Source</dt><dd>Saved local Relate graph</dd></dl></div>}
    </div>
    <aside className="identity-instruction"><span className="identity-step-mark">{position ? "03 / LOCATE" : serial ? "02 / IDENTIFY" : "01 / READ"}</span><h4>{position ? "Find the installed U range." : serial ? "Pull the identification tab." : "Read the front label."}</h4><p>{position ? "Highlight the saved position and compare it with the rack markings." : serial ? "Slide out the saved serial reference for a closer look." : "Select the label to enlarge the saved asset-tag reference."}</p><button type="button" className="identity-action" disabled={!available} onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>{expanded ? position ? "Reset highlight" : "Close reference" : action}</button>{position && expanded && <div className="identity-position-result"><small>SAVED LOCATION</small><strong>{resourceLabel(rack)}</strong><span>{value}</span></div>}<small className="identity-reference-note">{available ? "Inventory reference, read from local Relate. Compare with the physical equipment before choosing a verdict." : "This value is not included in the saved package. No value is inferred."}</small></aside>
  </section>;
}
