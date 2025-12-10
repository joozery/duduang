import React, { forwardRef } from 'react';

const variants = {
    default: 'bg-white border border-gray-200 shadow-sm',
    glass: 'bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm',
    elevated: 'bg-white shadow-md border border-gray-100',
};

const paddings = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
};

export const Card = forwardRef(
    ({ children, variant = 'default', padding = 'md', hoverable = false, className = '', ...props }, ref) => {
        const classes = `
      rounded-xl transition-all duration-200
      ${variants[variant]}
      ${paddings[padding]}
      ${hoverable ? 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer' : ''}
      ${className}
    `.trim().replace(/\s+/g, ' ');

        return (
            <div ref={ref} className={classes} {...props}>
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';

export const CardHeader = ({ children, className = '' }) => (
    <div className={`mb-4 ${className}`}>{children}</div>
);

export const CardBody = ({ children, className = '' }) => (
    <div className={className}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
    <div className={`mt-4 pt-4 border-t border-gray-200 ${className}`}>{children}</div>
);
