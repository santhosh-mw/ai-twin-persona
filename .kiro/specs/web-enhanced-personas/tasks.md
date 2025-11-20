# Implementation Plan

- [x] 1. Add web search research functions to OpenAI module
  - Create `researchDemographicWithWeb()` function that uses web search to gather current demographic insights
  - Create `researchSocialSentiment()` function that searches for social media reactions to news topics
  - Add error handling with try-catch blocks and fallback behavior
  - Add console logging for web search queries and results
  - _Requirements: 1.1, 1.4, 2.1, 2.5, 3.1, 3.2_

- [x] 2. Update persona generation to use web research
  - Modify `researchDemographic()` in `src/lib/openai.ts` to enable web search by default
  - Update `generatePersonas()` in `src/lib/personas.ts` to accept `useWebSearch` parameter
  - Call `researchDemographic()` before generating personas and capture the research results
  - Pass research context to `generatePersonaDetails()` as an optional parameter
  - Update `generatePersonaDetails()` to include research findings in the AI prompt
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.3_

- [x] 3. Enhance news testing with social sentiment research
  - Create `gatherSocialSentiment()` function in test route that calls `researchSocialSentiment()`
  - Modify POST handler to call `gatherSocialSentiment()` once before testing personas
  - Update `testPersona()` to accept optional `socialSentiment` parameter
  - Include sentiment research in the system prompt when available
  - Add error handling to fall back gracefully if sentiment research fails
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 3.2_

- [x] 4. Add configuration support for web search
  - Update `generatePersonas()` API route to pass through `useWebSearch` parameter from request
  - Update test API route to accept `useWebSearch` parameter for sentiment research
  - Add default values (true) to maintain backward compatibility
  - _Requirements: 3.3, 3.4_
