import React, { useEffect, useState } from 'react';

interface InternalQuestOverlaySlotProps {
  system: string;
  entityId: string;
  dateKey?: string;
  allowQuickConfirm?: boolean;
  className?: string;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'lemon-internal-quest-pill': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          enabled?: string;
          system?: string;
          'entity-id'?: string;
          'date-key'?: string;
          'api-base'?: string;
          'boards-web-base'?: string;
          'allow-quick-confirm'?: string;
        },
        HTMLElement
      >;
    }
  }
}

/**
 * Privacy-by-construction slot for the reusable `<lemon-internal-quest-pill>` Web Component.
 * When `VITE_INTERNAL_QUESTS_ENABLED !== 'true'` (default for public builds), Vite/Rollup
 * statically eliminates the import and renders `null` with zero network calls or bundle leaks.
 */
export const InternalQuestOverlaySlot: React.FC<InternalQuestOverlaySlotProps> = ({
  system,
  entityId,
  dateKey,
  allowQuickConfirm = true,
  className,
}) => {
  if (import.meta.env.VITE_INTERNAL_QUESTS_ENABLED !== 'true') {
    return null;
  }

  return (
    <InternalQuestOverlayActive
      system={system}
      entityId={entityId}
      dateKey={dateKey}
      allowQuickConfirm={allowQuickConfirm}
      className={className}
    />
  );
};

const InternalQuestOverlayActive: React.FC<InternalQuestOverlaySlotProps> = ({
  system,
  entityId,
  dateKey,
  allowQuickConfirm,
  className,
}) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    import('../../../../lemon-boards/packages/quest-badge/dist/index.js')
      .then((mod) => {
        mod.registerLemonQuestPill();
        if (active) setReady(true);
      })
      .catch(() => {
        // Silent fail if optional internal package is not built
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) return null;

  const apiBase = import.meta.env.VITE_LEMON_BOARDS_API_URL || 'http://127.0.0.1:3060/api';
  const webBase = import.meta.env.VITE_LEMON_BOARDS_WEB_URL || 'http://127.0.0.1:4260';

  return (
    <div
      className={className}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <lemon-internal-quest-pill
        enabled="true"
        system={system}
        entity-id={entityId}
        date-key={dateKey}
        api-base={apiBase}
        boards-web-base={webBase}
        allow-quick-confirm={allowQuickConfirm ? 'true' : 'false'}
      />
    </div>
  );
};
