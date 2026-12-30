import { CircleCheck, CircleX, Info, TriangleAlert, X, type IconComponent } from '../../icons'
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { iconGlyph } from '../../lib/icon-slot'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  title?: ReactNode
  children?: ReactNode
  /** Optional action — a retry, a link to the settings that fix this. */
  action?: ReactNode
  /**
   * Where the action sits. `below` (the default) suits a message of a sentence
   * or more; `end` puts it on the same line, for a one-line notice across a
   * page. It drops below again when the line runs out of room.
   */
  actionPlacement?: 'below' | 'end'
  /** Replaces the tone's glyph, e.g. with a `Spinner` while something runs. */
  icon?: IconComponent | ReactNode
  /** Hides the leading icon for a dense inline notice. */
  hideIcon?: boolean
  /**
   * Draws a close control and calls this when it is pressed. The host removes
   * the alert: only it knows whether the message should come back.
   */
  onClose?: () => void
  /** Names the close control, in the reader's language. */
  closeLabel?: string
}

const TONE: Record<
  AlertTone,
  { surface: string; mark: string; icon: typeof Info; live: 'polite' | 'assertive' }
> = {
  info: { surface: 'border-(--rule-2) bg-(--paper-2)', mark: 'text-(--ink-2)', icon: Info, live: 'polite' },
  success: { surface: 'border-transparent bg-(--ok-soft)', mark: 'text-(--ok)', icon: CircleCheck, live: 'polite' },
  warning: { surface: 'border-transparent bg-(--warn-soft)', mark: 'text-(--warn)', icon: TriangleAlert, live: 'polite' },
  /* Assertive: a danger alert interrupts because whatever the reader is doing
     is already failing. The other three wait for a pause in speech. */
  danger: { surface: 'border-transparent bg-(--danger-soft)', mark: 'text-(--danger)', icon: CircleX, live: 'assertive' },
}

/**
 * A message about the page, in place.
 *
 * Carries `role="alert"` for the danger tone and `role="status"` for the rest,
 * which is the difference between interrupting the reader and waiting for a
 * pause. Getting that backwards is the usual accessibility failure here: a
 * "saved" toast that talks over someone mid-sentence, or a payment error that
 * is never announced at all.
 *
 * The tone is the message's SEVERITY, not its decoration. Colour is doubled by
 * an icon and by the words, so the meaning survives both monochrome printing
 * and colour-blindness.
 *
 * @example
 * <Alert tone="danger" title="Upload failed">The file exceeds 25 MB.</Alert>
 */
export function Alert({
  tone = 'info',
  title,
  children,
  action,
  actionPlacement = 'below',
  icon,
  hideIcon = false,
  onClose,
  closeLabel = 'Dismiss',
  className,
  ...rest
}: AlertProps) {
  const { surface, mark, icon: toneIcon, live } = TONE[tone]

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-live={live}
      className={cn(
        'flex gap-3 rounded-(--radius-lg) border p-4 text-sm text-(--ink-2)',
        surface,
        className,
      )}
      {...rest}
    >
      {!hideIcon && (
        <span className={cn('mt-px grid size-[18px] shrink-0 place-items-center self-start', mark)}>
          {iconGlyph(icon ?? toneIcon, 18)}
        </span>
      )}
      <div
        className={cn(
          'min-w-0 flex-1',
          actionPlacement === 'end' && 'flex flex-wrap items-center justify-between gap-x-4 gap-y-5',
        )}
      >
        <div className="min-w-0">
          {title && <p className="m-0 font-medium text-(--ink)">{title}</p>}
          {children && <div className={cn('leading-relaxed', title && 'mt-1')}>{children}</div>}
        </div>
        {/* At the end, a small button gives up its extra height to the padding, so the
            mark, the line and the close control all sit on the first line of text. */}
        {action && <div className={actionPlacement === 'below' ? 'mt-3' : '-my-2'}>{action}</div>}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="relative -my-1 -me-1 grid size-7 shrink-0 place-items-center self-start rounded-(--radius-pill) text-(--ink-2) transition-colors duration-(--duration-fast) after:absolute after:-inset-2 hover:bg-(--control-fill) hover:text-(--ink)"
        >
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  )
}

export default Alert
