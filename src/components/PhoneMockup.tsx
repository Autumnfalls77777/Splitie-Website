import { Icon, type IconName } from './Icons';

function Avatar({
  initials,
  color,
  ring = false,
  small = false,
}: {
  initials: string;
  color: string;
  ring?: boolean;
  small?: boolean;
}) {
  return (
    <span
      className={`flex items-center justify-center rounded-full font-bold text-[#14180F] ${
        small ? 'h-[15px] w-[15px] text-[5.5px]' : 'h-6 w-6 text-[8px]'
      } ${ring ? (small ? 'ring-1 ring-surface' : 'ring-2 ring-lime') : ''}`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </span>
  );
}

const sparkHeights = [34, 58, 42, 72, 50, 84, 62, 46, 76, 56, 68, 90];

function MiniBars() {
  return (
    <span className="flex h-6 items-end gap-[2px]" aria-hidden="true">
      {sparkHeights.map((height, index) => (
        <span
          key={index}
          className="w-[3px] rounded-[1px]"
          style={{
            height: `${height}%`,
            backgroundColor:
              index === sparkHeights.length - 1 ? '#A6D32F' : 'rgba(166, 211, 47, 0.34)',
          }}
        />
      ))}
    </span>
  );
}

function MockTab({
  icon,
  label,
  active = false,
}: {
  icon: IconName;
  label: string;
  active?: boolean;
}) {
  return (
    <span className="flex flex-1 flex-col items-center justify-center gap-[1px]">
      <span
        className={`flex h-[15px] w-[19px] items-center justify-center rounded-[5px] ${
          active ? 'bg-lime-soft' : ''
        }`}
      >
        <Icon name={icon} size={9} className={active ? 'text-ink' : 'text-ink-subtle'} />
      </span>
      <span
        className={`text-[4.5px] font-semibold leading-none ${
          active ? 'text-ink' : 'text-ink-subtle'
        }`}
      >
        {label}
      </span>
    </span>
  );
}

export function PhoneMockup() {
  return (
    <div
      className="relative mx-auto w-full max-w-[330px]"
      role="img"
      aria-label="Splitie home screen showing the total balance, quick actions, an active trip, monthly spending and recent activity"
    >
      <div aria-hidden="true" className="phone-shell">
        <div className="phone-notch" />
        <div className="phone-screen">
          {/* Status bar */}
          <div className="flex items-center justify-between px-5 pb-1 pt-2.5 text-[8px] font-semibold text-ink/60">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-[6px] w-[9px] rounded-[2px] bg-ink/60" />
              <span className="inline-block h-[6px] w-[12px] rounded-[2px] border border-ink/50" />
            </span>
          </div>

          <div className="flex-1 overflow-hidden px-3.5 pb-2 pt-2">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[6.5px] font-semibold text-ink-subtle">Tuesday, 10 November</p>
                <p className="mt-[1px] font-display text-[13.5px] font-bold leading-tight tracking-[-0.04em] text-ink">
                  Evening, Prabal
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface">
                  <Icon name="bell" size={11} className="text-ink" />
                  <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-clay" />
                </span>
                <span className="relative">
                  <Avatar initials="P" color="#C9F25B" />
                  <span className="absolute -bottom-1 -right-1 flex h-[9px] w-[9px] items-center justify-center rounded-full border border-line bg-surface">
                    <Icon name="chevron-down" size={5} className="text-ink-muted" />
                  </span>
                </span>
              </div>
            </div>

            {/* Balance hero */}
            <div className="relative mt-2 overflow-hidden rounded-[20px] border border-[#14180F]/10 bg-gradient-to-br from-lime-bright to-lime p-[11px] shadow-[0_8px_18px_-8px_rgba(111,143,32,0.55)]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#14180F]/10 px-2 py-[3px] text-[6px] font-bold text-[#14180F]">
                  <span className="h-1 w-1 rounded-full bg-[#14180F]" />
                  2 active trips
                </span>
                <span className="flex -space-x-1.5">
                  <Avatar initials="A" color="#A6D32F" ring />
                  <Avatar initials="R" color="#E9EBDD" ring />
                  <Avatar initials="M" color="#8B6FE8" ring />
                </span>
              </div>

              <p className="mt-2 text-[6.5px] font-semibold text-[#14180F]/60">
                You are owed in total
              </p>
              <p className="font-display text-[25px] font-extrabold leading-none tracking-[-0.06em] text-[#14180F]">
                ₹3,480
              </p>
              <p className="mt-[2px] text-[6px] font-medium text-[#14180F]/55">
                Across your open trip balances
              </p>

              <div className="mt-2 flex items-end justify-between gap-2">
                <div className="flex gap-4">
                  <span>
                    <span className="block text-[5.5px] font-medium text-[#14180F]/55">
                      Owed to you
                    </span>
                    <span className="block text-[7.5px] font-bold text-[#14180F]">₹3,480</span>
                  </span>
                  <span>
                    <span className="block text-[5.5px] font-medium text-[#14180F]/55">
                      You owe
                    </span>
                    <span className="block text-[7.5px] font-bold text-[#14180F]">₹1,120</span>
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#14180F] px-2 py-[5px] text-[6.5px] font-bold text-[#F7F9EE]">
                  Settle up
                  <Icon name="arrow-right" size={6} />
                </span>
              </div>

              <span className="pointer-events-none absolute -bottom-4 right-2 font-display text-[52px] font-extrabold leading-none text-[#14180F]/[0.05]">
                ₹
              </span>
            </div>

            {/* Quick actions */}
            <div className="mt-2 flex gap-1.5">
              {(
                [
                  {
                    icon: 'receipt',
                    label: 'Add expense',
                    caption: 'Split it',
                    bg: 'bg-lime-soft',
                    fg: 'text-lime-deep',
                  },
                  {
                    icon: 'plane',
                    label: 'New trip',
                    caption: 'Plan it',
                    bg: 'bg-sky/10',
                    fg: 'text-sky',
                  },
                  {
                    icon: 'wallet',
                    label: 'Personal',
                    caption: 'Track it',
                    bg: 'bg-surface-alt',
                    fg: 'text-ink-muted',
                  },
                ] as const
              ).map((action) => (
                <div
                  key={action.label}
                  className="flex-1 rounded-xl border border-line bg-surface p-1.5"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-lg ${action.bg}`}
                  >
                    <Icon name={action.icon} size={9} className={action.fg} />
                  </span>
                  <p className="mt-[3px] text-[6px] font-bold text-ink">{action.label}</p>
                  <p className="text-[5px] font-medium text-ink-subtle">{action.caption}</p>
                </div>
              ))}
            </div>

            {/* Active trips */}
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-[8px] font-bold text-ink">Active trips</p>
                <p className="text-[5.5px] font-medium text-ink-subtle">2 on the go</p>
              </div>
              <p className="flex items-center gap-0.5 text-[6px] font-semibold text-lime-deep">
                See all
                <Icon name="arrow-right" size={6} />
              </p>
            </div>
            <div className="mt-1.5 overflow-hidden rounded-[14px] border border-line bg-surface">
              <div className="flex h-9 flex-col justify-between bg-gradient-to-br from-[#2E9C86] to-[#4C7DF0] px-2 py-1.5">
                <div className="flex items-start justify-between">
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-white/20 px-1.5 py-[1px] text-[4.5px] font-bold text-white">
                    <span className="h-[2px] w-[2px] rounded-full bg-white" />
                    Active
                  </span>
                  <span className="text-[11px] leading-none">🏖️</span>
                </div>
                <div>
                  <p className="font-display text-[9px] font-bold leading-none tracking-[-0.03em] text-white">
                    Goa with the usuals
                  </p>
                  <p className="mt-[2px] flex items-center gap-[2px] text-[4.5px] font-semibold text-white/70">
                    <Icon name="map-pin" size={5} />
                    Goa, India
                  </p>
                </div>
              </div>
              <div className="p-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[5px] font-medium text-ink-subtle">Total spent</p>
                    <p className="font-display text-[9px] font-bold leading-tight tracking-[-0.03em] text-ink">
                      ₹18,240
                    </p>
                  </div>
                  <span className="flex -space-x-1">
                    <Avatar initials="A" color="#A6D32F" ring small />
                    <Avatar initials="R" color="#E9EBDD" ring small />
                    <Avatar initials="M" color="#8B6FE8" ring small />
                    <Avatar initials="P" color="#C9F25B" ring small />
                  </span>
                </div>
                <div className="mt-1 h-[3px] overflow-hidden rounded-full bg-surface-alt">
                  <div className="h-full w-[62%] rounded-full bg-lime-deep" />
                </div>
                <div className="mt-[3px] flex items-center justify-between gap-2">
                  <span className="flex items-center gap-[2px] text-[4.5px] font-medium text-ink-subtle">
                    <Icon name="calendar" size={5} />
                    12–16 Nov · 4 people
                  </span>
                  <span className="text-[5px] font-bold text-positive">You&apos;re owed ₹2,360</span>
                </div>
              </div>
            </div>

            {/* Personal spending */}
            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-[8px] font-bold text-ink">November spending</p>
                <p className="text-[5.5px] font-medium text-ink-subtle">
                  Your own money, not the group&apos;s
                </p>
              </div>
              <p className="flex items-center gap-0.5 text-[6px] font-semibold text-lime-deep">
                Open
                <Icon name="arrow-right" size={6} />
              </p>
            </div>
            <div className="mt-1.5 rounded-[14px] border border-line bg-surface p-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-[12px] font-extrabold leading-none tracking-[-0.05em] text-ink">
                    ₹8,420
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="rounded-full bg-positive-soft px-1 py-[1px] text-[4.5px] font-bold text-positive">
                      +8% vs last month
                    </span>
                    <span className="text-[4.5px] font-medium text-ink-subtle">14 entries</span>
                  </div>
                </div>
                <MiniBars />
              </div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-surface-alt">
                  <span className="block h-full w-[54%] rounded-full bg-lime-deep" />
                </span>
                <span className="text-[4.5px] font-semibold text-ink-subtle">₹1,580 left</span>
              </div>
            </div>

            {/* Recent activity */}
            <div className="mt-2">
              <p className="text-[8px] font-bold text-ink">Recent activity</p>
              <p className="text-[5.5px] font-medium text-ink-subtle">The latest splits</p>
            </div>
            <div className="mt-1.5 divide-y divide-line rounded-[14px] border border-line bg-surface px-2">
              {[
                {
                  emoji: '🍝',
                  title: 'Dinner at Thalassa',
                  meta: 'You paid · 12 Nov',
                  amount: '₹2,400',
                  share: 'you lent ₹1,800',
                  positive: true,
                },
                {
                  emoji: '🚕',
                  title: 'Cab to the airport',
                  meta: 'Ravi paid · 11 Nov',
                  amount: '₹850',
                  share: 'your share ₹283',
                  positive: false,
                },
              ].map((row) => (
                <div key={row.title} className="flex items-center gap-1.5 py-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-surface-alt text-[9px]">
                    {row.emoji}
                  </span>
                  <span className="flex-1">
                    <span className="block text-[6px] font-bold text-ink">{row.title}</span>
                    <span className="block text-[5px] font-medium text-ink-subtle">
                      {row.meta}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-[6px] font-bold text-ink">{row.amount}</span>
                    <span
                      className={`block text-[4.5px] font-medium ${
                        row.positive ? 'text-positive' : 'text-ink-subtle'
                      }`}
                    >
                      {row.share}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Floating tab bar */}
          <div className="mx-2.5 mb-2.5 flex h-11 items-center rounded-[18px] border border-line/80 bg-surface/95 px-1.5 shadow-[0_8px_18px_-10px_rgba(20,24,15,0.4)]">
            <MockTab icon="home" label="Home" active />
            <MockTab icon="plane" label="Trips" />
            <span className="flex w-9 justify-center">
              <span className="flex h-7 w-7 -translate-y-1.5 items-center justify-center rounded-full bg-lime text-[13px] font-bold leading-none text-on-lime shadow-sm">
                +
              </span>
            </span>
            <MockTab icon="wallet" label="Personal" />
            <MockTab icon="chart" label="Insights" />
          </div>
        </div>
      </div>
    </div>
  );
}
