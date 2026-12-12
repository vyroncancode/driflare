import { Icon, socialLinks } from "./icons";

const reasons = [
  "New tools are announced the day they ship",
  "You can vote on what gets built next",
  "Bug reports on X are usually fixed the same week",
];

export function FollowShowcase({ compact = false }: { compact?: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {socialLinks().map((social) => (
        <a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          className="follow-showcase group"
          aria-label={`Follow Driflare on ${social.label} (${social.handle})`}
        >
          <span className="follow-glow" aria-hidden />
          <div className="flex items-start gap-4">
            <span className="follow-logo">
              <Icon name={social.icon} size={24} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">{social.label}</p>
              <p className="mono text-[12.5px] text-brand">{social.handle}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">{social.description}</p>
            </div>
            <Icon name="arrow-up-right" size={17} className="follow-arrow mt-1 shrink-0 text-ink-muted group-hover:text-brand" />
          </div>
          {!compact && (
            <ul className="mt-3 grid gap-1">
              {reasons.slice(0, 2).map((reason) => (
                <li key={reason} className="flex items-center gap-1.5 text-[12px] text-ink-muted">
                  <Icon name="check" size={12} className="text-brand" />
                  {reason}
                </li>
              ))}
            </ul>
          )}
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2.5 py-1.5 text-[12.5px] font-medium text-ink-soft transition group-hover:bg-brand group-hover:text-white">
            Follow {social.handle}
            <Icon name="arrow-right" size={13} />
          </span>
        </a>
      ))}
    </div>
  );
}
