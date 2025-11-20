# Design Document: Web-Enhanced Persona Generation and Testing

## Overview

This design enhances the existing persona generation and news testing system by integrating real-time web search capabilities. The system will use OpenAI's web search tool to gather current demographic insights when creating personas and to analyze social media reactions when testing news articles.

The enhancement maintains backward compatibility by making web search optional and providing graceful fallbacks when web search is unavailable or fails.

## Architecture

### Current System Flow

1. **Persona Generation**: `generatePersonas()` → `generatePersonaDetails()` → `generateCompletion()`
2. **News Testing**: `testPersona()` → `generateCompletion()`

### Enhanced System Flow

1. **Persona Generation**: `generatePersonas()` → `researchDemographic()` (web search) → `generatePersonaDetails()` (with research context) → `generateCompletion()`
2. **News Testing**: `testPersona()` → `researchSocialSentiment()` (web search) → `generateCompletion()` (with sentiment context)

### Key Design Decisions

1. **Non-Breaking Changes**: Web search is enabled by default but can be disabled via function parameters
2. **Graceful Degradation**: If web search fails, the system falls back to the current behavior
3. **Caching Strategy**: Research results are passed as context rather than cached to ensure freshness
4. **Parallel Processing**: Web research happens in parallel with other operations where possible

## Components and Interfaces

### 1. Enhanced OpenAI Module (`src/lib/openai.ts`)

Already updated with `responses.create()` API support.

**New Functions to Add**:

```typescript
// Research demographic information using web search
async function researchDemographicWithWeb(
  segment: string, 
  ageBand: string, 
  region: string, 
  personalities: string[]
): Promise<string>

// Research social sentiment for a news topic
async function researchSocialSentiment(
  newsContent: string,
  topic: string
): Promise<string>
```

### 2. Enhanced Persona Generator (`src/lib/aiPersonaGenerator.ts`)

**Modified Function**:

```typescript
async function generatePersonaDetails(
  segment: string,
  knobs: PersonaKnobs,
  behavior: BehaviorPrior,
  index: number,
  demographicResearch?: string  // NEW: Optional research context
): Promise<AIPersonaDetails>
```

**Changes**:
- Accept optional `demographicResearch` parameter
- Include research findings in the prompt when available
- No changes to return type or existing behavior

### 3. Enhanced Personas Module (`src/lib/personas.ts`)

**Modified Function**:

```typescript
async function generatePersonas(
  segment: string,
  segmentName: string,
  knobs: PersonaKnobs,
  count: number = 5,
  useWebSearch: boolean = true  // NEW: Enable/disable web search
): Promise<Persona[]>
```

**Changes**:
- Call `researchDemographicWithWeb()` before generating personas (if enabled)
- Pass research context to `generatePersonaDetails()`
- Update existing `researchDemographic()` to use web search

### 4. Enhanced Test Route (`src/app/api/test/route.ts`)

**Modified Function**:

```typescript
async function testPersona(
  content: string, 
  persona: Persona,
  socialSentiment?: string  // NEW: Optional sentiment context
): Promise<PersonaResponse>
```

**New Function**:

```typescript
async function gatherSocialSentiment(
  content: string
): Promise<string>
```

**Changes**:
- Call `gatherSocialSentiment()` once before testing all personas
- Pass sentiment context to each `testPersona()` call
- Include sentiment findings in the system prompt

## Data Models

### Research Context Types

```typescript
interface DemographicResearch {
  insights: string;
  sources: string[];
  timestamp: Date;
}

interface SocialSentiment {
  summary: string;
  commonReactions: string[];
  sources: string[];
  timestamp: Date;
}
```

Note: These types are for internal use and documentation. The actual implementation will pass research as strings to keep the design simple.

## Error Handling

### Web Search Failures

1. **Timeout**: If web search takes longer than 10 seconds, fall back to non-web generation
2. **API Error**: If OpenAI returns an error, log it and continue without web search
3. **Empty Results**: If web search returns no useful information, proceed with standard generation
4. **Rate Limiting**: If rate limited, fall back gracefully and log the issue

### Implementation Pattern

```typescript
try {
  const research = await researchDemographicWithWeb(...);
  // Use research
} catch (error) {
  console.error('Web search failed, falling back:', error);
  // Continue without research
}
```

### Logging Strategy

- Log all web search queries with timestamps
- Log success/failure status
- Log fallback occurrences
- Do NOT log full research content (may be large)

## Testing Strategy

### Unit Testing Approach

1. **Test web search functions independently**
   - Mock OpenAI responses
   - Test error handling and fallbacks
   - Verify prompt construction

2. **Test enhanced persona generation**
   - Test with and without web search
   - Verify research context is included in prompts
   - Test fallback behavior

3. **Test enhanced news testing**
   - Test sentiment research integration
   - Verify persona responses use sentiment context
   - Test parallel processing of personas

### Integration Testing

1. **End-to-end persona generation**
   - Generate personas with web search enabled
   - Verify personas reflect current trends
   - Compare with non-web-search baseline

2. **End-to-end news testing**
   - Test news article with sentiment research
   - Verify responses reflect social sentiment
   - Compare with non-web-search baseline

### Manual Testing Scenarios

1. **Persona Generation**
   - Generate "Gen Z Creator" personas and verify they mention current platforms/trends
   - Generate "Budget-Conscious Parent" personas and verify they reflect current economic concerns

2. **News Testing**
   - Test with a current news topic and verify sentiment matches real social media reactions
   - Test with a controversial topic and verify diverse reactions based on demographics

## Implementation Phases

### Phase 1: Web Search Infrastructure
- Update `researchDemographic()` to use web search
- Add `researchSocialSentiment()` function
- Add error handling and logging

### Phase 2: Persona Generation Enhancement
- Modify `generatePersonas()` to call web research
- Update `generatePersonaDetails()` to accept research context
- Test persona quality improvements

### Phase 3: News Testing Enhancement
- Modify test route to gather social sentiment
- Update `testPersona()` to use sentiment context
- Test response realism improvements

### Phase 4: Configuration and Monitoring
- Add configuration options for enabling/disabling web search
- Add detailed logging for monitoring
- Document usage and best practices
