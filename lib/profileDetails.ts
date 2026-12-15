// Ignore old app defaults when presenting an otherwise empty profile.
// User-authored text is preserved; this does not modify stored profiles.
export function profileDetails(profile: { headline?: string | null; location?: string | null; bio?: string | null }, isSelf: boolean) {
  const headline = profile.headline?.trim() || '';
  const location = profile.location?.trim() || '';
  const bio = profile.bio?.trim() || '';
  const defaultHeadlines = [
    'Real Estate Professional',
    'Real Estate Professional & BoolokOne Member',
    'BoolokOne Member',
    'Certified Real Estate Advisor @ BoolokOne Network',
    'Principal Real Estate Broker & Portfolio Advisor',
    'Elite Real Estate Broker & Commercial Portfolio Lead',
  ];
  const defaultBios = [
    'Real estate professional and advisor on the BoolokOne network.',
    'Real estate professional and certified portfolio advisor on the BoolokOne network.',
    'Principal Broker overseeing premium residential estates, commercial office syndication, and institutional real estate acquisitions. Specialized in turnkey acquisitions and AI-driven valuation models.',
  ];
  return {
    headline: headline && !defaultHeadlines.includes(headline) ? headline : (isSelf ? 'Add your professional headline' : 'No headline added'),
    location: location && location !== 'Global Real Estate Network' ? location : (isSelf ? 'Add your location' : 'No location added'),
    bio: bio && !defaultBios.includes(bio) ? bio : (isSelf ? 'Add your professional bio using Edit Profile.' : 'No bio added yet.'),
  };
}
