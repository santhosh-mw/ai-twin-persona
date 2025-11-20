export const personalityTraits = [
  {
    id: 'analytical',
    name: 'Analytical',
    description: 'Data-driven, logical, questions claims, wants evidence',
    behaviorModifier: { riskTolerance: -0.1, conformity: 0.0, noveltySeeking: 0.1 }
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Imaginative, values aesthetics, drawn to novel ideas',
    behaviorModifier: { riskTolerance: 0.15, conformity: -0.2, noveltySeeking: 0.25 }
  },
  {
    id: 'skeptical',
    name: 'Skeptical',
    description: 'Questions motives, resistant to marketing, cynical about claims',
    behaviorModifier: { riskTolerance: -0.2, conformity: -0.1, noveltySeeking: -0.1 }
  },
  {
    id: 'optimistic',
    name: 'Optimistic',
    description: 'Positive outlook, open to new things, trusting',
    behaviorModifier: { riskTolerance: 0.2, conformity: 0.1, noveltySeeking: 0.15 }
  },
  {
    id: 'pragmatic',
    name: 'Pragmatic',
    description: 'Practical, focused on utility, wants clear benefits',
    behaviorModifier: { riskTolerance: -0.05, conformity: 0.15, noveltySeeking: -0.05 }
  },
  {
    id: 'empathetic',
    name: 'Empathetic',
    description: 'Values human impact, socially conscious, emotionally driven',
    behaviorModifier: { riskTolerance: 0.0, conformity: 0.1, noveltySeeking: 0.05 }
  },
  {
    id: 'competitive',
    name: 'Competitive',
    description: 'Status-conscious, wants to be first, FOMO-driven',
    behaviorModifier: { riskTolerance: 0.25, conformity: -0.15, noveltySeeking: 0.3 }
  },
  {
    id: 'traditional',
    name: 'Traditional',
    description: 'Values heritage, prefers established brands, risk-averse',
    behaviorModifier: { riskTolerance: -0.25, conformity: 0.3, noveltySeeking: -0.2 }
  },
  {
    id: 'rebellious',
    name: 'Rebellious',
    description: 'Anti-establishment, questions authority, contrarian',
    behaviorModifier: { riskTolerance: 0.3, conformity: -0.35, noveltySeeking: 0.2 }
  },
  {
    id: 'detail-oriented',
    name: 'Detail-Oriented',
    description: 'Notices fine print, thorough researcher, perfectionist',
    behaviorModifier: { riskTolerance: -0.15, conformity: 0.05, noveltySeeking: 0.0 }
  }
];
