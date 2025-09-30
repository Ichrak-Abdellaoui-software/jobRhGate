import * as React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'ghost'|'solid' };
export function Button({ className='', variant='solid', ...props }: Props) {
  const base = 'rounded-xl px-3 py-2 text-sm transition';
  const solid = 'bg-indigo-600 text-white hover:bg-indigo-500 shadow';
  const ghost = 'text-gray-800 hover:bg-white/20';
  return <button className={`${base} ${variant==='ghost'? ghost : solid} ${className}`} {...props} />;
}
export default Button;
