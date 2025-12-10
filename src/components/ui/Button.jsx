import React, { forwardRef } from 'react';

const buttonVariants = {
    primary: 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md hover:shadow-lg hover:shadow-glow hover:-translate-y-0.5 active:translate-y-0',
    secondary: 'bg-secondary text-primary-600 shadow-sm hover:bg-secondary-dark hover:shadow-md',
    outline: 'bg-transparent text-primary-500 border-2 border-primary-500 hover:bg-primary-500 hover:text-white',
    ghost: 'bg-transparent text-gray-800 hover:bg-gray-100',
    danger: 'bg-red-500 text-white shadow-md hover:bg-red-600 hover:shadow-lg hover:-translate-y-0.5',
};

const buttonSizes = {
    sm: 'px-3 py-1.5 text-xs', // Reduced from px-4 py-2 text-sm
    md: 'px-4 py-2 text-sm', // Reduced from px-6 py-3 text-base
    lg: 'px-5 py-2.5 text-base', // Reduced from px-8 py-4 text-lg
};

export const Button = forwardRef(
    (
        {
            children,
            variant = 'primary',
            size = 'md',
            isLoading = false,
            fullWidth = false,
            className = '',
            ...props
        },
        ref
    ) => {
        const baseClasses = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

        const variants = {
            primary: 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 shadow-md hover:shadow-lg',
            secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-200',
            outline: 'border-2 border-primary-500 text-primary-600 hover:bg-primary-50',
            ghost: 'text-gray-600 hover:bg-gray-100',
            danger: 'bg-red-500 text-white hover:bg-red-600 shadow-md',
        };

        const sizes = {
            sm: 'px-3 py-1.5 text-xs', // Reduced from px-4 py-2 text-sm
            md: 'px-4 py-2 text-sm', // Reduced from px-6 py-3 text-base
            lg: 'px-5 py-2.5 text-base', // Reduced from px-8 py-4 text-lg
        };

        const classes = `
          ${baseClasses}
          ${variants[variant]}
          ${sizes[size]}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `.trim().replace(/\s+/g, ' ');

        return (
            <button
                ref={ref}
                className={classes}
                disabled={isLoading}
                {...props}
            >
                {isLoading && (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';
