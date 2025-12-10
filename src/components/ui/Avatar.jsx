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
                src={src}
                alt={alt || 'Avatar'}
                className="h-full w-full object-cover"
            />
            <AvatarPrimitive.Fallback className="flex h-full w-full items-center justify-center font-semibold text-white">
                {getInitials(fallback)}
            </AvatarPrimitive.Fallback>
        </AvatarPrimitive.Root>
    );
};
