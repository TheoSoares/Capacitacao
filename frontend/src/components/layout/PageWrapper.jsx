export default function PageWrapper({ children, className = '' }) {
  return (
    <main className={`ss-container ss-main ${className}`}>
      {children}
    </main>
  );
}
