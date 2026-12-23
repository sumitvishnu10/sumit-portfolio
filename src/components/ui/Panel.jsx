export default function Panel({ as = 'section', className = '', children, ...props }) {
  const Tag = as;
  return (
    <Tag className={`panel ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
