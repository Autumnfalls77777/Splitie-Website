/** Optional release notes, newest first. GitHub supplies the current APK version and digest. */
export type UpdateType = 'apk' | 'auto';

export type UpdateEntry = {
  version: string;
  /** YYYY-MM-DD */
  date: string;
  title: string;
  notes: string[];
  /** "apk" = needs a fresh download, "auto" = delivered by OTA update. */
  type: UpdateType;
};

export const updates: UpdateEntry[] = [
  {
    version: '1.0.4',
    date: '2026-12-22',
    title: 'Meet Splivia',
    notes: [
      'Trip invitations and shared summaries now use splivia.xyz.',
      'Android installs Splivia as a separate app. Keep your previous app until you have checked your data.',
    ],
    type: 'apk',
  },
  {
    version: '1.0.3',
    date: '2026-12-20',
    title: 'Invite friends with a link',
    notes: [
      'Share a trip invitation link. Friends can sign in, preview the trip and decide whether to join.',
      'Generate a new trip code to revoke earlier invitation links.',
      'Retry a failed security check during sign-in or signup.',
      'Choose whether to share usage analytics in Settings.',
    ],
    type: 'apk',
  },
  {
    version: '1.0.2',
    date: '2026-12-19',
    title: 'See what makes up each balance',
    notes: [
      'Check who owes whom and see an itemized breakdown of expenses for each person.',
    ],
    type: 'apk',
  },
  {
    version: '1.0.1',
    date: '2026-12-15',
    title: 'A clearer view of who owes whom',
    notes: [
      'See your largest balances first. Tap a name to see which expenses and payments make up the total.',
      'Send a reminder or record a partial payment when someone pays you back.',
      'Hear different sounds for new expenses, payment requests, invites, trip activity and reminders.',
    ],
    type: 'apk',
  },
  {
    version: '1.0.0',
    date: '2026-11-11',
    title: 'Initial release',
    notes: [
      'First public release of Splivia for Android.',
      'Create trips and add shared expenses that split equally, exactly, by percent or by shares.',
      'See the fewest transfers that settle a trip, then record a payment as made.',
      'Keep a separate personal ledger with monthly budgets, category charts and a CSV export.',
      'Join a trip with a code, set settle-up reminders and sign in with Google.',
      'Crashes are reported so fixes can ship over the air; native changes arrive as a new APK.',
    ],
    type: 'apk',
  },
];
