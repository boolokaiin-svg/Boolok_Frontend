import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API_BASE_URL, resolveImageUrl } from '../lib/api';
import { useSafetyRefresh } from '../lib/safetyEvents';

const tools = [
  { id: 'blueprint', title: 'Blueprint Generation', subtitle: 'Create 2D floor plans and 3D previews', icon: 'architecture', keywords: 'blueprint generation floor plan design architecture house 2d 3d' },
  { id: 'legal', title: 'Title & Legal AI', subtitle: 'Deed and EC verification', icon: 'verified-user', keywords: 'legal ai title deed ec verification documents property' },
  { id: 'predictions', title: 'Market Predictions', subtitle: 'Explore property market insights', icon: 'trending-up', keywords: 'market predictions trends investment growth insights' },
] as const;

export default function WorkspaceSearch({ mode }: { mode: 'profiles' | 'tools' }) {
  const { theme } = useTheme();
  const { token } = useAuth();
  const [query, setQuery] = useState('');
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [focused, setFocused] = useState(false);
  const [completedQuery, setCompletedQuery] = useState('');
  const text = query.trim();
  const searchKey = `${token || ''}:${text}`;
  useSafetyRefresh(() => { setProfiles([]); setCompletedQuery(''); setRetry(value => value + 1); });

  useEffect(() => {
    setProfiles([]);
    setError('');
    if (mode !== 'profiles' || text.length < 2) { setLoading(false); return; }
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/users/search`, {
          params: { q: text, compact: '1' }, signal: controller.signal, timeout: 15000,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (active) setProfiles(Array.isArray(response.data.results) ? response.data.results : []);
      } catch (_) {
        if (active) setError('Could not search profiles. Please try again.');
      } finally { if (active) { setLoading(false); setCompletedQuery(searchKey); } }
    }, 300);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [text, token, mode, retry]);

  const normalized = text.toLowerCase().replace(/\s+/g, '');
  const matches = tools.filter(tool => `${tool.title} ${tool.keywords}`.toLowerCase().replace(/\s+/g, '').includes(normalized));
  const open = (id: string, feature = false) => {
    Keyboard.dismiss(); setQuery(''); setFocused(false);
    if (feature) router.push(id === 'blueprint' ? '/(app)/blueprint' : id === 'predictions' ? '/(app)/predictions' : '/(app)/legal');
    else router.push({ pathname: '/(app)/profile', params: { id } });
  };
  const showResults = text.length > 0;
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.onSurface }]}>{mode === 'profiles' ? 'Find people' : 'Find a tool'}</Text>
      <View style={[styles.inputRow, { backgroundColor: theme.surface, borderColor: focused ? theme.primary : theme.outlineVariant }]}>
        <MaterialIcons name={mode === 'profiles' ? 'person-search' : 'search'} size={22} color={theme.primary} />
        <TextInput accessibilityLabel={mode === 'profiles' ? 'Search profiles by name or username' : 'Search workspace tools'}
          placeholder={mode === 'profiles' ? 'Search profiles by name or @username' : 'Search tools, e.g. Blueprint or Legal AI'}
          placeholderTextColor={theme.onSurfaceVariant} value={query} maxLength={50}
          onChangeText={value => setQuery(mode === 'profiles' ? value.replace(/^@/, '') : value)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          autoCapitalize="none" autoCorrect={false} returnKeyType="search"
          style={[styles.input, { color: theme.onSurface }]} />
        {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={styles.clear}>
          <MaterialIcons name="close" size={20} color={theme.onSurfaceVariant} />
        </Pressable>}
      </View>
      {showResults && <View style={[styles.results, { backgroundColor: theme.surface, borderColor: theme.outlineVariant }]}>
        {mode === 'tools' ? (matches.length ? matches.map(tool => (
          <Pressable key={tool.id} accessibilityRole="button" onPress={() => open(tool.id, true)} style={styles.result}>
            <MaterialIcons name={tool.icon} size={24} color={theme.primary} />
            <View style={styles.details}><Text style={[styles.name, { color: theme.onSurface }]}>{tool.title}</Text><Text style={{ color: theme.onSurfaceVariant }}>{tool.subtitle}</Text></View>
            <MaterialIcons name="chevron-right" size={22} color={theme.onSurfaceVariant} />
          </Pressable>
        )) : <Text style={[styles.message, { color: theme.onSurfaceVariant }]}>No tools found. Try “blueprint” or “legal”.</Text>) : (
          text.length < 2 ? <Text style={[styles.message, { color: theme.onSurfaceVariant }]}>Type at least 2 characters to find a profile.</Text>
            : loading || completedQuery !== searchKey ? <View style={styles.result}><ActivityIndicator color={theme.primary} /><Text style={{ color: theme.onSurfaceVariant }}>Searching profiles…</Text></View>
            : error ? <Pressable accessibilityRole="button" onPress={() => setRetry(value => value + 1)}><Text style={[styles.message, { color: theme.onSurfaceVariant }]}>{error} Tap to retry.</Text></Pressable>
            : profiles.length ? profiles.slice(0, 8).map(profile => {
              const id = profile.id || profile._id;
              const image = resolveImageUrl(profile.profilePicture);
              return <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Open ${profile.fullName || profile.username}'s profile`} onPress={() => open(id)} style={styles.result}>
                {image ? <Image source={{ uri: image }} style={styles.avatar} /> : <View style={[styles.avatar, { backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }]}><Text style={{ color: theme.onPrimary, fontWeight: '700' }}>{(profile.fullName || profile.username || 'M')[0]}</Text></View>}
                <View style={styles.details}><Text numberOfLines={1} style={[styles.name, { color: theme.onSurface }]}>{profile.fullName || profile.username}</Text><Text numberOfLines={1} style={{ color: theme.onSurfaceVariant }}>@{profile.username}</Text></View>
                <MaterialIcons name="chevron-right" size={22} color={theme.onSurfaceVariant} />
              </Pressable>;
            }) : <Text style={[styles.message, { color: theme.onSurfaceVariant }]}>No profiles found for “{text}”.</Text>
        )}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', marginBottom: 20 }, label: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingLeft: 14, minHeight: 48 },
  input: { flex: 1, minWidth: 0, padding: 12, fontSize: 14 }, clear: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  results: { marginTop: 8, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  result: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  details: { flex: 1, minWidth: 0, gap: 4 }, name: { fontSize: 14, fontWeight: '700' },
  avatar: { height: 38, width: 38, borderRadius: 19 }, message: { padding: 16, fontSize: 13, lineHeight: 20 },
});
