import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';

export const Avatar = ({ src, alt, fallback, size = 'md', className = '' }) => {
    const sizes = {
        sm: 'w-8 h-8 text-xs',
        md: 'w-10 h-10 text-sm',
        lg: 'w-14 h-14 text-base',
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <AvatarPrimitive.Root className={`inline-flex select-none items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary-500 to-primary-400 ${sizes[size]} ${className}`}>
            <AvatarPrimitive.Image
                src={src && !src.includes('via.placeholder.com') && !src.includes('placeholder') && !src.includes('placeholder.com') && src.startsWith('http') ? src : undefined}
                alt={alt || 'Avatar'}
                className="h-full w-full object-cover"
                onError={(e) => {
                    // Prevent broken image icon from showing
                    e.target.style.display = 'none';
                }}
                onLoadError={(e) => {
                    // Suppress placeholder.com errors
                    if (e.target.src && e.target.src.includes('placeholder.com')) {
                        e.target.style.display = 'none';
                    }
                }}
            />
            <AvatarPrimitive.Fallback className="flex h-full w-full items-center justify-center font-semibold text-white">
                {getInitials(fallback)}
            </AvatarPrimitive.Fallback>
        </AvatarPrimitive.Root>
    );
};
