// Helper to render category icons
import { Sparkles, Star, Hash, Hand, Circle } from 'lucide-react';

export const getCategoryIcon = (iconName, className = 'w-6 h-6') => {
    const icons = {
        Sparkles: Sparkles,
        Star: Star,
        Hash: Hash,
        Hand: Hand,
        Circle: Circle,
    };

    const IconComponent = icons[iconName];
    if (!IconComponent) return null;

    return <IconComponent className={className} />;
};
