import React, { forwardRef } from 'react';

export const Textarea = forwardRef(
    (
        {
            label,
            error,
            helperText,
            rows = 4,
            className = '',
            ...props
        },
        ref
    ) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-semibold text-gray-800 mb-2">
                        {label}
                        {props.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                )}
                <textarea
                    ref={ref}
                    rows={rows}
                    className={`
            w-full px-4 py-3 bg-white border-2 rounded-lg
            transition-all duration-200 outline-none resize-none
            ${error
                            ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100'
                            : 'border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-100'
                        }
            disabled:opacity-50 disabled:cursor-not-allowed
            placeholder:text-gray-400
            ${className}
          `}
                    {...props}
                />
                {error && (
                    <p className="mt-1.5 text-sm text-red-600">{error}</p>
                )}
                {helperText && !error && (
                    <p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
                )}
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';
