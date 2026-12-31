import { cn } from 'cn';
import { useState } from 'react';

export function Avatar({ login, className }: { login: string; className?: string }) {
  const [failed, setFailed] = useState('');
  return (
    <span
      className={cn(
        'relative grid size-6 shrink-0 place-items-center overflow-hidden rounded-full bg-[#3d3277] text-xs font-semibold text-white',
        className,
      )}
    >
      {login.slice(0, 1).toUpperCase()}
      {failed !== login && (
        <img
          key={login}
          alt=""
          src={`https://github.com/${login}.png?size=80`}
          onError={() => setFailed(login)}
          className="absolute inset-0 size-full"
        />
      )}
    </span>
  );
}
