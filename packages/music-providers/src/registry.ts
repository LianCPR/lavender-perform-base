import type { MusicProvider, ProviderStatus } from './types.ts';

declare const process: { env: Record<string, string | undefined> };

const providers = new Map<string, MusicProvider>();

/** A provider without an explicit status is treated as ready for compatibility. */
export function getProviderStatus(provider: MusicProvider): ProviderStatus {
  return (
    provider.status ?? {
      availability: 'ready',
      reason: `${provider.name} is configured for this build.`,
    }
  );
}

export function isProviderReady(provider: MusicProvider): boolean {
  return getProviderStatus(provider).availability === 'ready';
}

export function registerProvider(provider: MusicProvider): void {
  providers.set(provider.id, provider);
}

export function unregisterProvider(providerId: string): void {
  providers.delete(providerId);
}

export function getProvider(providerId: string): MusicProvider | undefined {
  return providers.get(providerId);
}

export function listProviders(): MusicProvider[] {
  return [...providers.values()];
}

/** Providers that can actually search or play right now. */
export function listReadyProviders(): MusicProvider[] {
  return listProviders().filter(isProviderReady);
}

/** Online music can be switched off at build time for a purely local app. */
export function isOnlineMusicEnabled(): boolean {
  return (process.env.EXPO_PUBLIC_ONLINE_MUSIC ?? '').trim().toLowerCase() !== 'off';
}

/**
 * The active provider for this build. `EXPO_PUBLIC_ONLINE_PROVIDER` selects one;
 * it defaults to Audius, the only provider enabled in this phase.
 */
export function getActiveProvider(): MusicProvider | null {
  if (!isOnlineMusicEnabled()) return null;
  const configured = (process.env.EXPO_PUBLIC_ONLINE_PROVIDER ?? '').trim();
  if (configured) {
    const provider = providers.get(configured);
    return provider && isProviderReady(provider) ? provider : null;
  }
  return providers.get('audius') ?? listReadyProviders()[0] ?? null;
}
