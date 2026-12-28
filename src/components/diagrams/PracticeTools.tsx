import type { IconType } from "react-icons";
import {
  SiAnsible, SiArgo, SiCilium, SiDocker, SiFalco, SiGithubactions, SiGrafana, SiHelm, SiKubernetes, SiOpentelemetry,
  SiPrometheus, SiTerraform, SiTrivy, SiVault,
} from "react-icons/si";

/** Each project's own logo colour; white where that is a navy too dark for this stage (Helm, Trivy). */
const COLOR = {
  Terraform: "#844FBA",
  Kubernetes: "#326CE5",
  Docker: "#2496ED",
  Ansible: "#EE0000",
  Helm: "#FFFFFF",
  "Argo CD": "#EF7B4D",
  "GitHub Actions": "#2088FF",
  Vault: "#FFEC6E",
  Trivy: "#FFFFFF",
  Falco: "#00AEC7",
  Cilium: "#F8C517",
  Prometheus: "#E6522C",
  Grafana: "#F46800",
  OpenTelemetry: "#F5A800",
} as const;

/** Logos whose cut-outs are white, not see-through. */
const PLATE = new Set(["Kubernetes", "Ansible"]);

/**
 * Tools shown beside each practice (owner's request, 2026-12-28). Named as tools we work with, never as partners;
 * the marks belong to their owners. Remove any the team does not use.
 */
const TOOLS: Record<string, readonly (readonly [name: keyof typeof COLOR, icon: IconType])[]> = {
  "cloud-consulting": [["Terraform", SiTerraform], ["Kubernetes", SiKubernetes], ["Docker", SiDocker], ["Ansible", SiAnsible]],
  devops: [["Docker", SiDocker], ["Helm", SiHelm], ["Argo CD", SiArgo], ["GitHub Actions", SiGithubactions]],
  "cloud-security": [["Vault", SiVault], ["Trivy", SiTrivy], ["Falco", SiFalco], ["Cilium", SiCilium]],
  compliance: [["Terraform", SiTerraform], ["GitHub Actions", SiGithubactions], ["Trivy", SiTrivy], ["Vault", SiVault]],
  "managed-cloud-services": [["Prometheus", SiPrometheus], ["Grafana", SiGrafana], ["OpenTelemetry", SiOpentelemetry], ["Kubernetes", SiKubernetes]],
};

export function PracticeTools({ slug, className }: { slug: string; className: string }) {
  return (
    <ul className={className} aria-label="Tools we work with">
      {(TOOLS[slug] ?? []).map(([name, Icon]) => (
        <li key={name}>
          <Icon data-mark={PLATE.has(name) ? "plate" : ""} color={COLOR[name]} aria-hidden="true" />
          {name}
        </li>
      ))}
    </ul>
  );
}
