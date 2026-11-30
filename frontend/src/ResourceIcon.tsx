import {
  ApartmentRounded,
  LayersRounded,
  GridViewRounded,
  StorageRounded,
  DnsRounded,
  SettingsInputComponentRounded,
  SettingsEthernetRounded,
  CableRounded,
  BusinessRounded,
  EngineeringRounded,
  HubRounded,
} from "@mui/icons-material";
const icons = {
  Building: ApartmentRounded,
  Floor: LayersRounded,
  Area: GridViewRounded,
  Rack: StorageRounded,
  Server: DnsRounded,
  PatchPanel: SettingsInputComponentRounded,
  Port: SettingsEthernetRounded,
  Cable: CableRounded,
  Customer: BusinessRounded,
  Operator: EngineeringRounded,
};
export default function ResourceIcon({ kind }: { kind: string }) {
  const Icon = icons[kind as keyof typeof icons] || HubRounded;
  return <Icon aria-hidden="true" className="resource-kind-icon" />;
}
