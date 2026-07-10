import React from 'react';
import { Button } from './Button';
import { Card } from './Card';

export interface ErrorCardProps {
  /** What happened, in plain words */
  title: string;
  /** How to fix it / what to try */
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * Shared error state for screen-level async failures. Voice rule: the title
 * says WHAT happened, the message says HOW TO FIX it, and there is always an
 * action when one exists.
 */
export const ErrorCard: React.FC<ErrorCardProps> = ({ title, message, onRetry, retryLabel = 'Try again' }) => (
  <Card className="p-8 flex flex-col items-center text-center gap-3" role="alert">
    <span className="text-4xl" aria-hidden="true">⚠️</span>
    <h2 className="font-display text-xl font-bold text-danger">{title}</h2>
    <p className="text-text-muted max-w-md">{message}</p>
    {onRetry && (
      <Button variant="primary" onClick={onRetry}>
        {retryLabel}
      </Button>
    )}
  </Card>
);
