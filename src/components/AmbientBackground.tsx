export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#eef2f7]"
    >
      <div
        className="absolute -top-36 -left-32 h-[520px] w-[520px] rounded-full opacity-[0.18] blur-[110px]"
        style={{
          background: 'radial-gradient(circle, #3b82f6 0%, rgba(59,130,246,0) 70%)',
        }}
      />
      <div
        className="absolute top-[18%] -right-40 h-[560px] w-[560px] rounded-full opacity-[0.16] blur-[120px]"
        style={{
          background: 'radial-gradient(circle, #6366f1 0%, rgba(99,102,241,0) 70%)',
        }}
      />
      <div
        className="absolute -bottom-44 left-[28%] h-[480px] w-[480px] rounded-full opacity-[0.14] blur-[120px]"
        style={{
          background: 'radial-gradient(circle, #0ea5e9 0%, rgba(14,165,233,0) 70%)',
        }}
      />
    </div>
  );
}
