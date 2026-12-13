import { ChevronDown } from 'lucide-react';

export default function Select({ className = '', wrapperClassName = '', children, ...props }) {
  return (
    <div className={`relative ${wrapperClassName}`}>
      <select
        {...props}
        className={`w-full appearance-none bg-white border border-slate-300 rounded-xl pl-3 pr-9 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition cursor-pointer ${className}`}
      >
        {children}
      </select>
      <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
    </div>
  );
}
