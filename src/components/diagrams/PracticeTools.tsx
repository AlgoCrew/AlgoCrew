import type { IconType } from "react-icons";
import {
  SiAnsible, SiArgo, SiCilium, SiDocker, SiFalco, SiGithubactions, SiGrafana, SiHelm, SiKubernetes, SiOpentelemetry,
  SiPrometheus, SiTerraform, SiTrivy, SiVault,
} from "react-icons/si";

/**
 * Tools shown beside each practice (owner's request, 2026-12-28). Named as tools we work with, never as partners;
 * the marks belong to their owners. Remove any the team does not use.
 */
const TOOLS: Record<string, readonly (readonly [name: string, icon: IconType])[]> = {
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
          <Icon data-mark="" aria-hidden="true" />
          {name}
        </li>
      ))}
    </ul>
  );
}
