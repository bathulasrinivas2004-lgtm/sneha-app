import { useState } from 'react';
import type { Character } from '../types/sneha';

interface CharacterAvatarProps {
  character: Pick<Character, 'name' | 'avatarUrl' | 'initials' | 'avatarAccent'>;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-base',
  xl: 'w-24 h-24 text-xl',
  '2xl': 'w-32 h-32 text-2xl',
};

export function CharacterAvatar({ character, size = 'md', className = '' }: CharacterAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (character.avatarUrl && !imgFailed) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full bg-[#EDE9FE] dark:bg-[#241B38] ring-1 ring-[#6D28D9]/15 dark:ring-[#A78BFA]/20 ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={character.avatarUrl}
          alt={`Portrait of ${character.name}, AI fictional character`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Avatar of ${character.name}`}
      className={`relative shrink-0 flex items-center justify-center rounded-full font-semibold tracking-tight text-white ring-1 ring-[#6D28D9]/20 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${character.avatarAccent || '#6D28D9'} 0%, #3B0764 100%)`,
      }}
    >
      <span>{character.initials}</span>
    </div>
  );
}
