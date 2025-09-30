import * as React from 'react';
type Props = React.HTMLAttributes<HTMLSpanElement> & { variant?: 'secondary'|'outline' };
export function Badge({ className='', variant='outline', ...props }: Props) {
  const base = 'inline-flex items-center rounded-md px-2 py-0.5 text-xs';
  const outline = 'border border-gray-300 text-gray-700';
  const secondary = 'bg-gray-100 text-gray-700';
  return <span className={`${base} ${variant==='secondary'? secondary : outline} ${className}`} {...props} />;
}
export default Badge;
