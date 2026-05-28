export type AgentData = {
  codename: string;
  status: "Deep Cover" | "Active" | "Burned";
  stats: {
    label: string;
    value: string;
  }[];
  dossier: string;
};

const dotColorMap: Record<AgentData["status"], string> = {
  "Deep Cover": "bg-[#F97316]",
  Active: "bg-[#22C55E]",
  Burned: "bg-[#EF4444]",
};

type Props = {
  data: AgentData;
};

export function AgentCard({ data }: Props) {
  const dotColorClass = dotColorMap[data.status];

  return (
    <div className="w-[393px] mx-auto flex flex-col gap-[12px]">
      {/* Header card */}
      <div className="bg-white w-full overflow-hidden">
        {/* Hero placeholder */}
        <div className="aspect-[395/256] w-full bg-gradient-to-br from-[#c8c8c8] to-[#a0a0a0]" />
        {/* Header section */}
        <div className="p-[16px] flex flex-row justify-between items-start">
          <span className="text-[20px] font-bold leading-[1.2] text-[#000000]">
            {data.codename}
          </span>
          {/* Status badge */}
          <div className="flex flex-row items-center gap-[8px] px-[8px] py-[4px] rounded-[40px] bg-[#eeeeee]">
            <span
              aria-hidden="true"
              className={`inline-block w-[8px] h-[8px] rounded-full shrink-0 ${dotColorClass}`}
            />
            <span className="text-[13px] font-bold leading-[1.2] text-[#000000]">
              {data.status}
            </span>
          </div>
        </div>
      </div>

      {/* Stats card */}
      <div className="w-[359px] mx-auto bg-white rounded-[8px] drop-shadow-[0px_2px_2px_rgba(0,0,0,0.05)] p-[16px]">
        {data.stats.map((stat, i) => (
          <div
            key={i}
            className="flex flex-row justify-between py-[10px] border-b border-[#e4e4e4]"
          >
            <span className="text-[13px] font-medium leading-[1.2] text-[#8b8b8b]">
              {stat.label}
            </span>
            <span className="text-[13px] font-bold leading-[1.2] text-[#000000]">
              {stat.value}
            </span>
          </div>
        ))}
      </div>

      {/* Dossier card */}
      <div className="w-[359px] mx-auto bg-white rounded-[8px] drop-shadow-[0px_2px_2px_rgba(0,0,0,0.05)] p-[16px] flex flex-col gap-[12px]">
        <span className="text-[15px] font-bold leading-[1.2] text-[#000000]">
          Dossier
        </span>
        <p className="text-[12px] font-normal leading-[1.4] text-[#000000]">
          {data.dossier}
        </p>
      </div>
    </div>
  );
}
