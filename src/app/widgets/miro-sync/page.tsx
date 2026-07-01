import { MiroSyncForm } from "./MiroSyncForm";

export default function MiroSyncPage() {
  return (
    <div className="flex flex-col gap-[32px]">
      {/* Page heading block */}
      <div className="flex flex-col gap-[8px]">
        <h1 className="bg-[linear-gradient(90deg,#51A2FF_0%,#AD46FF_100%)] bg-clip-text [font-family:var(--font-space-grotesk)] text-[36px] leading-[40px] font-bold text-transparent">
          Miro Sync
        </h1>
        <p className="[font-family:var(--font-inter)] text-[16px] leading-[24px] text-[#99A1AF]">
          Export a widget snapshot to your Miro board.
        </p>
      </div>

      {/* Form */}
      <MiroSyncForm />
    </div>
  );
}
