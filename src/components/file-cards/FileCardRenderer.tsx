/**
 * src/components/file-cards/FileCardRenderer.tsx
 *
 * Routes any OutboxCard to the correct component.
 * Named "FileCardRenderer" for backwards compatibility but handles all card types.
 */

import React from 'react';
import { OutboxCard } from '../../types/sdui';
import { MarkdownCard } from './MarkdownCard';
import { TextCard } from './TextCard';
import { PDFPill } from './PDFPill';
import { ReminderCard } from '../cards/ReminderCard';
import { ActionConfirmCard } from '../cards/ActionConfirmCard';
import { ActionChooseCard } from '../cards/ActionChooseCard';
import { AlertCard } from '../cards/AlertCard';
import { ReferenceCard } from '../cards/ReferenceCard';
import { StatusCard } from '../cards/StatusCard';

interface Props {
  card: OutboxCard;
  onDismiss: (id: string) => void;
}

export const FileCardRenderer: React.FC<Props> = ({ card, onDismiss }) => {
  const dismiss = () => onDismiss(card.id);

  switch (card.type) {
    case 'file':
      switch (card.subtype) {
        case 'markdown': return <MarkdownCard card={card} onDismiss={dismiss} />;
        case 'text':     return <TextCard card={card} onDismiss={dismiss} />;
        case 'pdf':      return <PDFPill card={card} onDismiss={dismiss} />;
        default:         return null;
      }

    case 'reminder':
      return <ReminderCard card={card} onAcknowledge={dismiss} />;

    case 'action':
      switch (card.subtype) {
        case 'confirm': return <ActionConfirmCard card={card} onDismiss={dismiss} />;
        case 'choose':  return <ActionChooseCard card={card} onDismiss={dismiss} />;
        default:        return null;
      }

    case 'alert':
      return <AlertCard card={card} onDismiss={dismiss} />;

    case 'reference':
      return <ReferenceCard card={card} onDismiss={dismiss} />;

    case 'status':
      return <StatusCard card={card} onDismiss={dismiss} />;

    default:
      return null;
  }
};
