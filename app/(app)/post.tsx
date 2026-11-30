import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import ProfessionalSocialFeedScreen from './feed';

// Preserve shared URLs and display the selected post in the social feed.
export default function SharedPostScreen() {
  const { postId } = useLocalSearchParams<{ postId?: string }>();
  return <ProfessionalSocialFeedScreen focusedPostId={postId} />;
}
