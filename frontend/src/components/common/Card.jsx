export default function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag
      className={`ss-card p-5 ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
