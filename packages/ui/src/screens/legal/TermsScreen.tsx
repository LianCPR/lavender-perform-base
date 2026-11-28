import { APP_NAME } from '@lavender/shared';

import { LegalDocument, type LegalSection } from './LegalDocument';

const UPDATED = '28 November 2026';

const sections: LegalSection[] = [
  {
    heading: '1. These terms',
    paragraphs: [
      `These Terms of Service govern your use of ${APP_NAME} (the "app"). By installing, opening or using the app you agree to them. If you do not agree, do not use the app.`,
      'The app is a client. It plays audio you own and audio that third-party catalogs offer for streaming. It does not sell music, and it does not grant you any rights to the recordings it can reach.',
    ],
  },
  {
    heading: '2. Your licence to use the app',
    paragraphs: [
      'You receive a personal, non-exclusive, non-transferable, revocable licence to use the app on devices you control, for your own non-commercial listening.',
      'You may not resell the app, redistribute modified copies, reverse engineer it except where law allows, or use it to build a competing service on top of the catalogs it connects to.',
    ],
  },
  {
    heading: '3. Third-party catalogs and content',
    paragraphs: [
      'Music available through the app is supplied by independent providers — currently Audius and the Internet Archive — and is streamed from their servers, under their terms and their licences. Lavender hosts no catalog of its own.',
      'Availability, quality, artwork and licensing can change or disappear at any time, because those decisions belong to the provider and the rights holder. The app reports what a provider actually streams; it does not transcode, mirror or re-host audio.',
      'Where a provider requires attribution, the app shows it. If a track is restricted in your region or requires a provider subscription, the app tells you and does not attempt to bypass the restriction.',
    ],
  },
  {
    heading: '4. Files you import',
    paragraphs: [
      'You can add audio files from your own device. Those files stay on that device: Lavender does not upload your audio, and it does not send file contents to any server.',
      'You are responsible for holding the rights needed to play the files you import. Imported metadata is used only to organise your library and to build playlists, favorites and listening history.',
    ],
  },
  {
    heading: '5. Accounts and sync',
    paragraphs: [
      'Accounts are optional. If you sign in, the app stores account identifiers and library metadata (playlists, favorites, preferences and listening history) so your library follows you between devices. Audio is never part of that sync.',
      'You are responsible for keeping access to your sign-in method secure. You can delete your account data at any time from the app; see the Privacy Policy for what is stored and how it is removed.',
    ],
  },
  {
    heading: '6. Acceptable use',
    paragraphs: ['You agree not to use the app to:'],
    bullets: [
      'infringe copyright or neighbouring rights, including by redistributing streams;',
      'scrape, mirror or bulk-download provider catalogs, or work around their rate limits;',
      'circumvent geographic, subscription or other access restrictions;',
      'interfere with the app, its providers or other listeners, including by automated attacks;',
      'break any law that applies to you.',
    ],
  },
  {
    heading: '7. Availability and changes',
    paragraphs: [
      'The app is provided as-is and may change. Features can be added, altered or removed, and a provider can stop responding without notice. We do not guarantee uninterrupted or error-free operation.',
      'We may update these terms. The date at the top of this page shows the current version; continued use after a change means you accept it.',
    ],
  },
  {
    heading: '8. Disclaimer and liability',
    paragraphs: [
      'To the extent permitted by law, the app is provided without warranties of any kind, express or implied, including fitness for a particular purpose and non-infringement.',
      'To the extent permitted by law, we are not liable for indirect, incidental or consequential loss, or for loss of data, arising from your use of the app or from a provider’s content, availability or conduct. Nothing in these terms limits liability that cannot be limited by law.',
    ],
  },
  {
    heading: '9. Ending use',
    paragraphs: [
      'You may stop using the app at any time and remove it from your devices. We may suspend or end access to account features if these terms are seriously or repeatedly breached.',
    ],
  },
  {
    heading: '10. Contact',
    paragraphs: [
      'Questions about these terms: legal@lavender.app.',
      'If a rights holder believes content reachable through the app infringes their rights, they should contact the provider that hosts it. Lavender does not host or serve the recordings.',
    ],
  },
];

export function TermsScreen() {
  return (
    <LegalDocument
      title="Terms of Service"
      updated={UPDATED}
      intro={`These terms explain what ${APP_NAME} does, what it does not do, and the rules that apply when you use it. They are written to be read, not to hide anything.`}
      sections={sections}
    />
  );
}
