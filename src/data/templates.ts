export const segmentTemplates = [
  {
    id: 'eco-millennial',
    name: 'Eco-conscious Millennial',
    description: 'Environmentally aware, values sustainability, skeptical of greenwashing',
    defaultKnobs: {
      ageBand: '28-38',
      region: 'Urban coastal',
      priceSensitivity: 'medium' as const,
      platformPreference: ['Instagram', 'LinkedIn', 'Substack'],
      personalityMix: ['analytical', 'empathetic'],
      incomeLevel: 'medium' as const,
      educationLevel: 'bachelors' as const,
      locationType: 'urban' as const,
      techSavviness: 'high' as const,
      socialMediaIntensity: 'high' as const,
      familyStatus: 'couple' as const,
      politicalLeaning: 'liberal' as const,
      industry: 'Professional Services',
      primaryValues: ['sustainability', 'authenticity', 'social-responsibility']
    }
  },
  {
    id: 'tech-early-adopter',
    name: 'Tech Early Adopter',
    description: 'Loves new technology, high risk tolerance, influential in their network',
    defaultKnobs: {
      ageBand: '25-40',
      region: 'Tech hubs',
      priceSensitivity: 'low' as const,
      platformPreference: ['Twitter/X', 'Reddit', 'HackerNews'],
      personalityMix: ['analytical', 'competitive', 'skeptical'],
      incomeLevel: 'high' as const,
      educationLevel: 'bachelors' as const,
      locationType: 'urban' as const,
      techSavviness: 'expert' as const,
      socialMediaIntensity: 'very-high' as const,
      familyStatus: 'single' as const,
      politicalLeaning: 'moderate' as const,
      industry: 'Technology',
      primaryValues: ['innovation', 'efficiency', 'progress']
    }
  },
  {
    id: 'budget-conscious-parent',
    name: 'Budget-Conscious Parent',
    description: 'Practical, value-focused, risk-averse, seeks proven solutions',
    defaultKnobs: {
      ageBand: '32-45',
      region: 'Suburban',
      priceSensitivity: 'high' as const,
      platformPreference: ['Facebook', 'Pinterest', 'Local forums'],
      personalityMix: ['pragmatic', 'detail-oriented'],
      incomeLevel: 'medium' as const,
      educationLevel: 'some-college' as const,
      locationType: 'suburban' as const,
      techSavviness: 'medium' as const,
      socialMediaIntensity: 'moderate' as const,
      familyStatus: 'family-with-kids' as const,
      politicalLeaning: 'moderate' as const,
      industry: 'Education/Healthcare',
      primaryValues: ['family', 'security', 'value']
    }
  },
  {
    id: 'gen-z-creator',
    name: 'Gen Z Creator',
    description: 'Authenticity-driven, socially conscious, platform-native',
    defaultKnobs: {
      ageBand: '18-26',
      region: 'Urban/Digital-first',
      priceSensitivity: 'medium' as const,
      platformPreference: ['TikTok', 'Instagram', 'Discord'],
      personalityMix: ['creative', 'rebellious', 'empathetic'],
      incomeLevel: 'low' as const,
      educationLevel: 'some-college' as const,
      locationType: 'urban' as const,
      techSavviness: 'expert' as const,
      socialMediaIntensity: 'very-high' as const,
      familyStatus: 'single' as const,
      politicalLeaning: 'liberal' as const,
      industry: 'Creative/Entertainment',
      primaryValues: ['authenticity', 'self-expression', 'social-justice']
    }
  }
];
