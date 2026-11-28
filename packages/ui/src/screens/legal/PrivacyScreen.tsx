import { APP_NAME } from '@lavender/shared';

import { LegalDocument, type LegalSection } from './LegalDocument';

const UPDATED = '28 November 2026';

const sections: LegalSection[] = [
  {
    heading: '1. The short version',
    paragraphs: [
      `${APP_NAME} is local-first. Your audio files never leave your device, there are no ads, no third-party analytics and no tracking SDKs, and your listening is not sold or shared for advertising.`,
      'The app talks to music providers so it can search and stream, and — only if you sign in — to a database so your playlists and preferences follow you between devices.',
    ],
  },
  {
    heading: '2. What stays on your device',
    paragraphs: [
      'The following is stored locally and is not uploaded unless you sign in and the item is listed in section 4:',
    ],
    bullets: [
      'imported audio files and the metadata read from them;',
      'library index, playlists, favorites and saved online tracks;',
      'playback state (current track, queue, position, volume, shuffle and repeat);',
      'appearance, audio-quality and other preferences;',
      'listening history used for the in-app recommendations, plus anything you dismiss.',
    ],
  },
  {
    heading: '3. What is sent to music providers',
    paragraphs: [
      'When you search or play, the app sends the request to the provider you are using — currently Audius and the Internet Archive. That request includes your search text or track identifier, and necessarily your IP address.',
      'Providers operate under their own privacy policies, which Lavender does not control. Requesting a stream also means the provider can see that the track was played.',
      'The app caches provider responses for a short time so repeated searches do not hit them again. The cache is memory-only and is discarded when the app closes.',
    ],
  },
  {
    heading: '4. What is stored when you sign in',
    paragraphs: [
      'Signing in is optional. If you do, the app stores the following in its database so it can sync across your devices:',
    ],
    bullets: [
      'your account identifier, display name and email address from the sign-in provider;',
      'playlists, favorites, saved online tracks and playback preferences;',
      'listening history needed to restore "recently played" and recommendations.',
    ],
  },
  {
    heading: '5. What is never collected',
    paragraphs: [
      'No audio file contents, no contact list, no location, no advertising identifier, no keystroke or screen recordings, and no behavioural profile sold to anyone. The app does not run third-party analytics or crash-reporting SDKs.',
    ],
  },
  {
    heading: '6. Security',
    paragraphs: [
      'Synced rows are protected per account: the database enforces row-level access so one account cannot read another’s library, and all traffic uses TLS. Credentials are held by the sign-in provider and are never stored in the app in readable form.',
    ],
  },
  {
    heading: '7. Retention and deletion',
    paragraphs: [
      'Local data lives until you clear it, reset the app or uninstall it. Clearing the taste profile removes listening history; removing a playlist or favorite deletes that row.',
      'Deleting your account removes your synced library and profile from the database. Locally stored files and preferences are removed when you uninstall the app or reset it from Settings.',
    ],
  },
  {
    heading: '8. Your rights',
    paragraphs: [
      'Depending on where you live, you may have the right to access, correct, export, restrict or delete your personal data, and to object to processing. Because synced data is tied to your account, you can exercise most of these directly in the app; otherwise use the contact address below.',
    ],
  },
  {
    heading: '9. Children',
    paragraphs: [
      'The app is not directed to children under the age required by local law to consent to data processing, and accounts are not intended for them.',
    ],
  },
  {
    heading: '10. Changes and contact',
    paragraphs: [
      'If this policy changes materially, the date at the top of this page changes and the app will point it out where appropriate.',
      'Privacy questions or requests: privacy@lavender.app.',
    ],
  },
];

export function PrivacyScreen() {
  return (
    <LegalDocument
      title="Privacy Policy"
      updated={UPDATED}
      intro={`This policy describes exactly what ${APP_NAME} stores, what it sends to the music providers you use, and what happens when you sign in. It is written to be checked against the app's behaviour.`}
      sections={sections}
    />
  );
}
