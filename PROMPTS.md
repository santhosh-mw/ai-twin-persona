# Complete List of Prompts Used in AI Twin Persona

This document lists all prompts and system prompts used throughout the application for OpenAI API calls.

---

## 1. Persona Generation Prompts

### 1.1 Generate Persona Details
**Location:** `src/lib/aiPersonaGenerator.ts` - `generatePersonaDetails()`

**System Prompt:**
```
You are a market research expert creating realistic, diverse personas. Each persona must be unique and authentic. Return only valid JSON.
```

**User Prompt:**
```
Generate a unique, realistic persona for market research. This is persona #${index + 1} in a panel.

Segment: ${segment}
Age Range: ${knobs.ageBand}
Region: ${knobs.region}
Price Sensitivity: ${knobs.priceSensitivity}
Personality Traits: ${personalityTraits}
Platforms: ${knobs.platformPreference.join(', ')}

Behavioral Profile:
- Risk Tolerance: ${(behavior.riskTolerance * 100).toFixed(0)}%
- Conformity: ${(behavior.conformity * 100).toFixed(0)}%
- Novelty Seeking: ${(behavior.noveltySeeking * 100).toFixed(0)}%

[Optional if demographicResearch exists:]
Demographic Research Insights:
${demographicResearch}

Use these current insights to inform the persona's characteristics, concerns, and behaviors.

Create a UNIQUE persona with:
1. A realistic full name (first and last)
2. A specific occupation that fits the segment
3. A detailed 2-3 sentence bio that captures their personality, lifestyle, and motivations
4. An emoji avatar that represents their profession (choose from: 👨‍💼 👩‍💻 👨‍🎨 👩‍🔬 👨‍🏫 👩‍⚕️ 👨‍🌾 👩‍🍳 👨‍🔧 👩‍✈️ 👨‍💻 👩‍🎨 👨‍⚕️ 👩‍🔬 👨‍🎓 👩‍💼)

Return ONLY valid JSON in this exact format:
{
  "fullName": "First Last",
  "occupation": "Job Title",
  "bio": "Detailed bio here...",
  "avatar": "👨‍💼"
}
```

---

## 2. Demographic Research Prompts

### 2.1 Demographic Research (Without Web Search)
**Location:** `src/lib/openai.ts` - `researchDemographic()`

**System Prompt:**
```
You are a market research analyst providing data-driven demographic insights based on established research and demographic patterns.
```

**User Prompt:**
```
Based on your knowledge of demographics and psychographics, provide insights for: ${segment}, age ${ageBand}, in ${region}, with personality traits: ${personalities.join(', ')}.

Focus on:
1. Media consumption habits and platform preferences
2. Values and decision-making patterns
3. Common concerns and skepticism triggers
4. Communication style preferences
5. Recent trends affecting this demographic

Provide a concise 3-4 sentence summary with specific, actionable insights based on typical patterns for this demographic.
```

### 2.2 Demographic Research (With Web Search)
**Location:** `src/lib/openai.ts` - `researchDemographicWithWeb()`

**System Prompt:**
```
You are a market research analyst providing data-driven demographic insights. Use web search to find current, real-world information about this demographic segment.
```

**User Prompt:**
```
Search for current demographic insights about: ${segment}, age ${ageBand}, in ${region}, with personality traits: ${personalities.join(', ')}.

Focus on finding:
1. Current media consumption habits and platform preferences
2. Recent values and decision-making patterns
3. Common concerns and skepticism triggers in 2024-2025
4. Communication style preferences
5. Recent trends and events affecting this demographic

Provide a concise 3-4 sentence summary with specific, current insights based on recent data and trends.
```

---

## 3. Content Testing Prompts

### 3.1 Persona Reaction Test
**Location:** `src/app/api/test/route.ts` - `testPersona()`

**System Prompt:**
```
You are simulating a persona with these characteristics:
- Background: ${persona.background}
- Risk tolerance: ${persona.behavior.riskTolerance.toFixed(2)} (0=risk-averse, 1=risk-seeking)
- Conformity: ${persona.behavior.conformity.toFixed(2)} (0=independent, 1=follows norms)
- Novelty-seeking: ${persona.behavior.noveltySeeking.toFixed(2)} (0=traditional, 1=innovation-focused)
- Price sensitivity: ${persona.knobs.priceSensitivity}

Respond as this persona would to the press release/headline. Be authentic to their psychology.

[Optional if socialSentiment exists:]
Context - Current social sentiment about similar topics:
${socialSentiment}
```

**User Prompt:**
```
React to this press release/headline:

"${content}"

Provide your response in this JSON format:
{
  "reaction": "positive|neutral|negative|confused",
  "reasoning": "why you feel this way (2-3 sentences)",
  "predictedMisreads": ["potential misunderstanding 1", "potential misunderstanding 2"],
  "concerns": ["concern 1", "concern 2"]
}
```

### 3.2 Social Sentiment Research
**Location:** `src/lib/openai.ts` - `researchSocialSentiment()`

**System Prompt:**
```
You are a social media analyst. Use web search to find real, current social media reactions and public sentiment about this topic.
```

**User Prompt:**
```
Search for recent social media reactions and discussions about: "${topic}"

Find reactions from:
1. Twitter/X posts from the past 30 days
2. Reddit discussions from the past 30 days
3. Recent news articles and their comment sections

Analyze and summarize:
- Common emotional reactions (excitement, concern, skepticism, anger, etc.)
- Key concerns or questions people are raising
- Patterns in how different groups are responding
- Notable skepticism or criticism patterns

Provide a concise 4-5 sentence summary of the social sentiment landscape.
```

---

## 4. A/B Comparison Prompts

### 4.1 Comparison Analysis
**Location:** `src/app/api/compare/route.ts` - `POST()`

**System Prompt:** None (uses default)

**User Prompt:**
```
Compare these two press releases and their panel reactions:

Asset A: "${contentA}"
- Acceptance: ${verdictA.acceptanceRate.toFixed(1)}%
- Confusion themes: ${verdictA.confusionThemes.join(', ')}
- Risk notes: ${verdictA.riskNotes.join(', ')}

Asset B: "${contentB}"
- Acceptance: ${verdictB.acceptanceRate.toFixed(1)}%
- Confusion themes: ${verdictB.confusionThemes.join(', ')}
- Risk notes: ${verdictB.riskNotes.join(', ')}

List 3-5 key factors explaining the ${acceptanceDelta.toFixed(1)}% difference. Focus on: framing, jargon, cultural fit, clarity.
Return as JSON array: ["factor 1", "factor 2", ...]
```

---

## Summary by Use Case

| Use Case | File | Function | Web Search? |
|----------|------|----------|-------------|
| Generate Persona | `aiPersonaGenerator.ts` | `generatePersonaDetails()` | No |
| Research Demographics | `openai.ts` | `researchDemographic()` | Optional |
| Research Demographics (Web) | `openai.ts` | `researchDemographicWithWeb()` | Yes |
| Test Persona Reaction | `api/test/route.ts` | `testPersona()` | No |
| Research Social Sentiment | `openai.ts` | `researchSocialSentiment()` | Yes |
| Compare A/B Results | `api/compare/route.ts` | `POST()` | No |

---

## Notes

- All prompts use the `gpt-5` model (as configured in `openai.ts`)
- Web search is enabled via the `tools` parameter: `[{ type: "web_search" }]`
- System prompts and user prompts are combined as: `System: ${systemPrompt}\n\nUser: ${prompt}`
- Rate limiting is applied to all API calls (max 50 requests per minute)

