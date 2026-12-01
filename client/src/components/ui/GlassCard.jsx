export default function GlassCard({
  children,
  className = '',
  variant = 'card', // 'card' | 'light' | 'dark'
  ...props
}) {
  const styles = {
    card: 'glass-card p-5 sm:p-6',
    light: 'glass-light p-5 sm:p-6',
    dark: 'glass-dark p-6 sm:p-8 text-white',
  };

  return (
    <div className={`${styles[variant] || styles.card} ${className}`} {...props}>
      {children}
    </div>
  );
}
