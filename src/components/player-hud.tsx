
'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Player } from '@/lib/types';
import { User } from 'lucide-react';
import { getPlaceholderImage } from '@/lib/placeholder-images';

interface PlayerHUDProps {
  player: Player;
  score: number;
  isCurrentPlayer: boolean;
}

export function PlayerHUD({ player, score, isCurrentPlayer }: PlayerHUDProps) {
  const playerImage = getPlaceholderImage(player === 1 ? 'player1-bg' : 'player2-bg');

  return (
    <Card
      className={cn(
        'w-48 text-center transition-all duration-300 ease-in-out overflow-hidden border-2',
        isCurrentPlayer && player === 1 && 'border-primary shadow-lg shadow-primary/30 scale-105 bg-primary/5',
        isCurrentPlayer && player === 2 && 'border-accent shadow-lg shadow-accent/30 scale-105 bg-accent/5',
        !isCurrentPlayer && 'border-transparent opacity-70'
      )}
    >
      <div className="relative h-16">
        {playerImage && (
            <Image 
                src={playerImage.imageUrl}
                alt={playerImage.description}
                data-ai-hint={playerImage.imageHint}
                fill
                sizes="192px"
                style={{ objectFit: 'cover' }}
            />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
        <CardHeader className="absolute inset-0 flex items-center justify-center pb-2">
            <CardTitle className={cn('flex items-center justify-center gap-2 text-lg text-card-foreground/90 drop-shadow-sm')}>
                <User className="h-5 w-5" />
                Player {player}
            </CardTitle>
        </CardHeader>
      </div>

      <CardContent className="pt-4">
        <p className="text-4xl font-bold">{score}</p>
        <p className="text-sm text-muted-foreground">Squares</p>
      </CardContent>

      <div 
        className={cn(
            "h-1.5 w-full transition-all",
            player === 1 ? "bg-primary" : "bg-accent",
            isCurrentPlayer ? "opacity-100" : "opacity-50"
        )}
      />
    </Card>
  );
}
