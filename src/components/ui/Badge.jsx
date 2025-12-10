import React from 'react';

const badgeVariants = {
    default: 'bg-purple-50 text-gray-600 border-gray-200',
    primary: 'bg-primary-100 text-primary-700 border-primary-300',
    secondary: 'bg-secondary text-primary-600 border-secondary-dark',
    success: 'bg-green-100 text-green-700 border-green-300',
    warning: 'bg-orange-100 text-orange-700 border-orange-300',
    danger: 'bg-red-100 text-red-700 border-red-300',
};

const badgeSizes = {
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3.5 py-1 text-sm',
    lg: 'px-4.5 py-1.5 text-base',
};

export const Badge = ({
    children,
    variant = 'default',
    size = 'md',
    className = '',
    ...props
}) => {
    const classes = [
        'inline-flex items-center justify-center rounded-full font-semibold border transition-all',
        badgeVariants[variant],
        badgeSizes[size],
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <span className={classes} {...props}>
            {children}
        </span>
    );
};
