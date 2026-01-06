import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-3.5 py-2.5 rounded-xl font-black transition-all duration-200 flex items-center justify-center gap-2 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-tight text-[10px] sm:text-xs active:scale-95";
  
  const variants = {
    primary: "bg-brand-600 hover:bg-brand-700 text-white shadow-md border-b-2 border-brand-800",
    secondary: "bg-orange-600 hover:bg-orange-700 text-white shadow-md border-b-2 border-orange-800",
    outline: "border-2 border-slate-900 dark:border-white text-slate-950 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-900"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};