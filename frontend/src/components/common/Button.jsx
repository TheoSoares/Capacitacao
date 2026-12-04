const variants = {
  primary: 'ss-action-primary',
  secondary: 'ss-action-secondary',
  ghost: 'ss-action-ghost',
};

export default function Button({
  variant = 'primary',
  fullWidth = true,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`${fullWidth ? 'w-full' : ''} ss-action ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}