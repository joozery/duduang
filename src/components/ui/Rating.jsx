import React from 'react';
import { Star } from 'lucide-react';

const ratingSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4.5 h-4.5',
    lg: 'w-6 h-6',
};

export const Rating = ({
    value,
    max = 5,
    size = 'md',
    showValue = false,
    interactive = false,
    onChange,
}) => {
    const [hoverValue, setHoverValue] = React.useState(null);

    const handleClick = (index) => {
        if (interactive && onChange) {
            onChange(index + 1);
        }
    };

    const handleMouseEnter = (index) => {
        if (interactive) {
            setHoverValue(index + 1);
        }
    };

    const handleMouseLeave = () => {
        if (interactive) {
            setHoverValue(null);
        }
    };

    const displayValue = hoverValue !== null ? hoverValue : value;

    return (
        <div className={`inline-flex items-center gap-2 ${interactive ? 'cursor-pointer' : ''}`}>
            <div className="flex gap-0.5">
                {Array.from({ length: max }).map((_, index) => {
                    const starValue = index + 1;
                    const isFilled = starValue <= displayValue;
                    const isHalf =
                        !isFilled && starValue - 0.5 <= displayValue && displayValue < starValue;

                    return (
                        <span
                            key={index}
                            className={`transition-all ${isFilled ? 'text-amber-400' : 'text-gray-300'} ${interactive ? 'hover:scale-110' : ''
                                }`}
                            onClick={() => handleClick(index)}
                            onMouseEnter={() => handleMouseEnter(index)}
                            onMouseLeave={handleMouseLeave}
                        >
                            <Star
                                className={ratingSizes[size]}
                                fill={isFilled || isHalf ? 'currentColor' : 'none'}
                            />
                        </span>
                    );
                })}
            </div>
            {showValue && (
                <span className="text-sm font-semibold text-gray-600 ml-1">
                    {value.toFixed(1)} / {max}
                </span>
            )}
        </div>
    );
};
