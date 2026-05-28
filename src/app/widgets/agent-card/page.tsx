import { AgentCard } from "./AgentCard";
import type { AgentData } from "./AgentCard";

const agentData: AgentData = {
  codename: "Specter",
  status: "Deep Cover",
  stats: [
    { label: "Real Name", value: "Classified" },
    { label: "Agency", value: "Mossad" },
    { label: "Specialty", value: "Assassination & Sabotage" },
    { label: "Location", value: "Classified" },
    { label: "Clearance level", value: "10 / 10" },
    { label: "Missions completed", value: "78" },
  ],
  dossier:
    "Identity fully classified. Believed to be behind at least a dozen high-profile neutralizations. No confirmed photograph exists. Rumored to have retired twice.",
};

export default function AgentCardPage() {
  return (
    <div className="-m-[48px] bg-[#f3f3f3] min-h-screen p-[48px]">
      <AgentCard data={agentData} />
    </div>
  );
}
