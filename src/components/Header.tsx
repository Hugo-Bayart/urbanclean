import { User } from 'lucide-react';

/**
 * Header Client : titre "Espace Client"
 * Sticky en haut
 */
export const Header = () => {
  return (
    <div className="bg-black">
      <div className="max-w-sm mx-auto h-14 flex items-center justify-center gap-3 px-4">
        <User className="w-6 h-6 text-accent" />
        <span className="text-lg font-semibold">Espace Client</span>
      </div>
    </div>
  );
};
