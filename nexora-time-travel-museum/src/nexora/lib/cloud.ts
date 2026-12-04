import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';

export interface User {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

export interface ExplorerCloudDoc {
  uid: string;
  displayName: string;
  savedDiscoveries: string[];
  bookmarkedRooms: string[];
  unlockedAnomalies: string[];
  completedObjectives: string[];
  lastPortal: 'universe' | 'challenges' | 'studio' | 'admin';
  lastEra: 'past' | 'present' | 'future';
  lastRoomId: string;
  preferredLanguage: 'en' | 'fr' | 'es' | 'ar';
}

function toUser(u: any): User | null {
  if (!u) return null;
  const m = u.user_metadata || {};
  return {
    uid: u.id,
    displayName: m.full_name || m.name || u.email || null,
    email: u.email ?? null,
    photoURL: m.avatar_url || m.picture || null,
    emailVerified: Boolean(u.email_confirmed_at),
  };
}

export async function testConnection(): Promise<boolean> {
  return true;
}

export async function signInExplorerWithGoogle(): Promise<void> {
  const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin });
  if (result.error) throw result.error instanceof Error ? result.error : new Error(String(result.error));
}

export async function signOutExplorer(): Promise<void> {
  await supabase.auth.signOut();
}

export function subscribeAuth(cb: (user: User | null) => void): () => void {
  let last: string | null | undefined;
  const emit = (u: any) => {
    const id = u?.id ?? null;
    if (id === last) return;
    last = id;
    cb(toUser(u));
  };
  const { data } = supabase.auth.onAuthStateChange((_e, session) => {
    setTimeout(() => emit(session?.user), 0);
  });
  supabase.auth.getSession().then(({ data: s }) => emit(s.session?.user));
  return () => data.subscription.unsubscribe();
}

export async function loadExplorerProfile(uid: string): Promise<ExplorerCloudDoc | null> {
  const { data, error } = await supabase.from('explorers').select('*').eq('user_id', uid).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    uid: data.user_id,
    displayName: data.display_name,
    savedDiscoveries: data.saved_discoveries,
    bookmarkedRooms: data.bookmarked_rooms,
    unlockedAnomalies: data.unlocked_anomalies,
    completedObjectives: data.completed_objectives,
    lastPortal: data.last_portal as ExplorerCloudDoc['lastPortal'],
    lastEra: data.last_era as ExplorerCloudDoc['lastEra'],
    lastRoomId: data.last_room_id,
    preferredLanguage: data.preferred_language as ExplorerCloudDoc['preferredLanguage'],
  };
}

export async function upsertExplorerProfile(uid: string, p: ExplorerCloudDoc, _isNew: boolean): Promise<void> {
  const { error } = await supabase.from('explorers').upsert({
    user_id: uid,
    display_name: (p.displayName || 'Explorer').slice(0, 120),
    saved_discoveries: p.savedDiscoveries.slice(0, 64),
    bookmarked_rooms: p.bookmarkedRooms.slice(0, 20),
    unlocked_anomalies: p.unlockedAnomalies.slice(0, 20),
    completed_objectives: p.completedObjectives.slice(0, 64),
    last_portal: p.lastPortal,
    last_era: p.lastEra,
    last_room_id: p.lastRoomId.slice(0, 64),
    preferred_language: p.preferredLanguage,
  });
  if (error) throw error;
}
