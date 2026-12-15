import { Redirect } from 'expo-router';

// Preserve existing dashboard links while the dashboard is paused.
export default function DashboardRedirect() {
  return <Redirect href="/(app)/insights" />;
}
