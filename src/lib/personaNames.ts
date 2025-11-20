// Helper functions for persona name generation
export function getPersonaName(segment: string, index: number) {
  const namePool: Record<string, Array<{ first: string; last: string; occupation: string }>> = {
    'eco-millennial': [
      { first: 'Maya', last: 'Chen', occupation: 'Sustainability Consultant' },
      { first: 'Alex', last: 'Rivera', occupation: 'Environmental Blogger' },
      { first: 'Jordan', last: 'Kim', occupation: 'Green Tech Entrepreneur' },
      { first: 'Sam', last: 'Patel', occupation: 'Urban Farmer' },
      { first: 'Riley', last: 'Thompson', occupation: 'Climate Activist' },
      { first: 'Casey', last: 'Morales', occupation: 'Renewable Energy Analyst' },
      { first: 'Avery', last: 'Zhang', occupation: 'Zero-Waste Advocate' },
    ],
    'tech-early-adopter': [
      { first: 'Dev', last: 'Singh', occupation: 'Software Engineer' },
      { first: 'Casey', last: 'Wu', occupation: 'Product Manager' },
      { first: 'Morgan', last: 'Lee', occupation: 'Tech Investor' },
      { first: 'Taylor', last: 'Johnson', occupation: 'UX Designer' },
      { first: 'Avery', last: 'Martinez', occupation: 'Data Scientist' },
      { first: 'Quinn', last: 'Park', occupation: 'AI Researcher' },
      { first: 'Reese', last: 'Cohen', occupation: 'Startup Founder' },
    ],
    'budget-conscious-parent': [
      { first: 'Jessica', last: 'Brown', occupation: 'Elementary Teacher' },
      { first: 'Michael', last: 'Davis', occupation: 'Accountant' },
      { first: 'Sarah', last: 'Wilson', occupation: 'Nurse' },
      { first: 'David', last: 'Anderson', occupation: 'Small Business Owner' },
      { first: 'Emily', last: 'Taylor', occupation: 'HR Manager' },
      { first: 'Robert', last: 'Miller', occupation: 'Retail Manager' },
      { first: 'Jennifer', last: 'Moore', occupation: 'Administrative Assistant' },
    ],
    'gen-z-creator': [
      { first: 'Zoe', last: 'Garcia', occupation: 'Content Creator' },
      { first: 'Kai', last: 'Nguyen', occupation: 'TikTok Influencer' },
      { first: 'Luna', last: 'Rodriguez', occupation: 'Graphic Designer' },
      { first: 'Phoenix', last: 'Chen', occupation: 'Freelance Videographer' },
      { first: 'Sage', last: 'Williams', occupation: 'Social Media Manager' },
      { first: 'River', last: 'Patel', occupation: 'Digital Artist' },
      { first: 'Indigo', last: 'Kim', occupation: 'Podcast Host' },
    ],
  };

  const pool = namePool[segment] || namePool['tech-early-adopter'];
  return pool[index % pool.length];
}
