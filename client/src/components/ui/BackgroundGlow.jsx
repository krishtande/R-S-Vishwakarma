const BackgroundGlow = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-bg" aria-hidden="true">
      <div 
        className="hidden sm:block absolute top-0 left-0 w-[45vw] h-[45vw] max-w-[560px] max-h-[560px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(200, 169, 126, 0.12) 0%, rgba(200, 169, 126, 0.02) 55%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
      <div 
        className="hidden sm:block absolute bottom-0 right-0 w-[50vw] h-[50vw] max-w-[640px] max-h-[640px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(93, 64, 55, 0.08) 0%, rgba(93, 64, 55, 0.01) 55%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
    </div>
  );
};

export default BackgroundGlow;
