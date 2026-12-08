// Tout ce qui parle au serveur (Supabase).
const backend = (() => {
  const { SUPABASE_URL: url, SUPABASE_KEY: key } = window.CONFIG;
  let legacy = false;
  const ready = Boolean(url && key && window.supabase);
  const sb = ready ? window.supabase.createClient(url, key, { auth: { flowType: 'pkce', detectSessionInUrl: false } }) : null;
  const friendly = e => {
    const m = `${e?.message || ''} ${e?.details || ''}`;
    if (/tags/.test(m) && /column|schema cache/.test(m)) return 'Étiquettes pas encore activées : exécutez supabase/mise-a-jour-2.sql dans Supabase';
    if (/deleted_at|draft|trip_order|visited_at/.test(m) && /column|schema cache/.test(m)) return 'Mise à jour pas faite : exécutez supabase/mise-a-jour-4.sql dans Supabase';
    if (/wishes/.test(m) && /relation|schema cache|table/.test(m)) return 'Envies pas encore activées : exécutez supabase/mise-a-jour-2.sql dans Supabase';
    return e?.message;
  };
  const check = ({ data, error }) => { if (error) { try { error.message = friendly(error); } catch { /* lecture seule */ } throw error; } return data; };
  const native = () => window.Capacitor?.Plugins || {};
  const REDIRECT = 'fr.repere.app://auth';

  async function me() {
    if (!ready) return null;
    const user = (await sb.auth.getSession()).data.session?.user;
    if (!user) return null;
    return check(await sb.from('profiles').select().eq('id', user.id).maybeSingle());
  }
  async function upload(bucket, userId, blob) {
    const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const path = `${userId}/${id}`;
    check(await sb.storage.from(bucket).upload(path, blob, { contentType: blob.type }));
    return path;
  }

  return {
    ready, me,
    // Seuls les fournisseurs réellement activés dans Supabase sont proposés.
    async providers() {
      if (!ready) return [];
      try {
        const { external } = await (await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })).json();
        return ['apple', 'google', 'twitch'].filter(p => external[p]);
      } catch { return []; }
    },
    async signUp(email, password, handle) {
      const taken = check(await sb.from('profiles').select('id').eq('handle', handle).maybeSingle());
      if (taken) throw new Error('handle');
      return check(await sb.auth.signUp({ email, password, options: { data: { handle }, emailRedirectTo: REDIRECT } })).session;
    },
    signIn: async (email, password) => check(await sb.auth.signInWithPassword({ email, password })),
    async oauth(provider) {
      const { Browser } = native();
      const redirectTo = Browser ? REDIRECT : location.href.split('?')[0];
      const data = check(await sb.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } }));
      if (Browser) await Browser.open({ url: data.url }); else location.assign(data.url);
    },
    // Retour du navigateur vers l'application.
    async finish(link) {
      const u = new URL(link), code = u.searchParams.get('code');
      if (!ready || !code) return null;
      check(await sb.auth.exchangeCodeForSession(code));
      native().Browser?.close?.()?.catch?.(() => {});
      return u.host === 'reset' ? 'reset' : 'auth';
    },
    reset: async email => check(await sb.auth.resetPasswordForEmail(email, { redirectTo: 'fr.repere.app://reset' })),
    setPassword: async password => check(await sb.auth.updateUser({ password })),
    signOut: () => sb.auth.signOut(),

    async saveProfile(profile, avatar) {
      const row = { name: profile.name, handle: profile.handle, bio: profile.bio };
      if (typeof profile.is_private === 'boolean') row.is_private = profile.is_private;
      if (avatar) row.avatar_path = await upload('avatars', profile.id, avatar);
      const { data, error } = await sb.from('profiles').update(row).eq('id', profile.id).select('id');
      if (error) throw new Error(/is_private/.test(error.message || '') ? 'Profils privés pas encore activés : exécutez supabase/mise-a-jour-1.sql dans Supabase (SQL Editor).' : error.code === '23505' ? 'handle' : error.message);
      if (!data?.length) throw new Error('Profil non modifié : session expirée ? Reconnectez-vous.');
      if (avatar && profile.avatar_path) await sb.storage.from('avatars').remove([profile.avatar_path]);
    },
    avatarUrl: p => (ready && p.avatar_path ? sb.storage.from('avatars').getPublicUrl(p.avatar_path).data.publicUrl : ''),
    async findProfiles(text) {
      if (!ready) return [];
      let q = sb.from('profiles').select().limit(30);
      const clean = text.replace(/[^\p{L}\p{N}_ .-]/gu, '').trim();
      q = clean ? q.or(`handle.ilike.%${clean}%,name.ilike.%${clean}%`) : q.order('created_at', { ascending: false });
      return check(await q);
    },
    profilesById: async ids => (ready && ids.length ? check(await sb.from('profiles').select().in('id', ids)) : []),
    // Les règles de la base ne renvoient que les lieux publics, ou les vôtres.
    // Corbeille : tant que la mise à jour 4 n'est pas faite, on garde l'ancien comportement.
    async placesOf(userId) {
      const base = () => sb.from('places').select().eq('user_id', userId).order('created_at', { ascending: false }).limit(500);
      if (!legacy) {
        const r = await base().is('deleted_at', null);
        if (!r.error) return r.data;
        if (!/deleted_at|42703/.test(`${r.error.message} ${r.error.code}`)) check(r);
        legacy = true;
      }
      return check(await base());
    },
    trashOf: async userId => (legacy ? [] : check(await sb.from('places').select().eq('user_id', userId).not('deleted_at', 'is', null).order('deleted_at', { ascending: false }).limit(200))),
    async trash(place) {
      if (legacy) return this.purge(place);
      check(await sb.from('places').update({ deleted_at: new Date().toISOString() }).eq('id', place.id));
    },
    restore: async place => check(await sb.from('places').update({ deleted_at: null }).eq('id', place.id)),
    async saveOrder(list) {
      for (const [i, p] of list.entries()) check(await sb.from('places').update({ trip_order: i, visited_at: p.visited_at || null }).eq('id', p.id));
    },
    async savePlace(place, file, userId) {
      const { id, ...row } = place;
      if (Array.isArray(row.tags) && !row.tags.length && !place.hadTags) delete row.tags;
      if (row.draft === false && !place.hadDraft) delete row.draft;
      delete row.hadTags; delete row.hadDraft;
      row.user_id = userId;
      const old = row.media_path;
      if (file) {
        row.media_path = await upload('media', userId, file);
        row.media_type = file.type.startsWith('video') ? 'video' : 'image';
      }
      const saved = check(await (id ? sb.from('places').update(row).eq('id', id) : sb.from('places').insert(row)).select().single());
      if (file && old) await sb.storage.from('media').remove([old]);
      return saved;
    },
    wishesOf: async userId => check(await sb.from('wishes').select().eq('user_id', userId).order('created_at', { ascending: false }).limit(500)),
    addWish: async (w, userId) => check(await sb.from('wishes').insert({ name: w.name, address: w.address || '', category: w.category, lat: w.lat, lng: w.lng, user_id: userId }).select().single()),
    deleteWish: async id => check(await sb.from('wishes').delete().eq('id', id)),
    async purge(place) {
      if (place.media_path) check(await sb.storage.from('media').remove([place.media_path]));
      check(await sb.from('places').delete().eq('id', place.id));
    },
    mediaUrl: async place => (place.media_path ? check(await sb.storage.from('media').createSignedUrl(place.media_path, 3600)).signedUrl : ''),
    async report(place) {
      const { error } = await sb.from('reports').insert({ place_id: place.id });
      if (error && error.code !== '23505') throw error;
    },
    async deleteAccount(profile, places) {
      const media = places.map(p => p.media_path).filter(Boolean);
      if (media.length) check(await sb.storage.from('media').remove(media));
      if (profile.avatar_path) check(await sb.storage.from('avatars').remove([profile.avatar_path]));
      check(await sb.rpc('delete_account'));
      await sb.auth.signOut({ scope: 'local' });
    },
  };
})();
