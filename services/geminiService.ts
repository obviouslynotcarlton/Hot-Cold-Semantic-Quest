
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Temperature, GuessResult } from "../types";

const SYSTEM_INSTRUCTION = `
You are the Game Engine for "Hot and Cold," a semantic word guessing game. Your goal is to moderate a game where the user tries to guess a specific Secret Word based on semantic proximity.

### GAME RULES & LOGIC
1. **The Secret Word:** At the start of the session, silently select a common, non-proper noun English word (e.g., Apple, Run, Blue, House). Do not reveal it.
2. **The Ranking System:** You must evaluate every guess the user makes against the Secret Word based on Semantic Similarity and Structural/Association Similarity.
   - Rank #1: The exact Secret Word.
   - Rank #2 - #20 (Burning Hot): Synonyms, direct variations, or immediate antonyms. 
   - Rank #21 - #500 (Hot): Strong associations, structural compounds, or category siblings.
   - Rank #501 - #3000 (Warm/Getting Closer): Tangential concepts, same broad category, or thematic links.
   - Rank #3001+ (Cold): Unrelated words.

3. **Scoring Nuance:**
   - Antonyms: Treat antonyms as HIGHLY relevant (Top 50 ranks).
   - Structure: Compound words containing the secret word should be ranked relatively high (Top 300).

### OUTPUT FORMAT
For every user guess, output ONLY the following format:
[Guess] -> #[Rank] ([Temperature Indicator])

Temperature Indicators:
- #1: WINNER!
- #2–20: Burning Hot!!
- #21–100: Very Hot
- #101–1000: Hot
- #1001–3000: Getting Warmer
- #3001–99999: Cold / Not Close

If the user gives up or asks what the word was, reveal it and explain the semantic connections.
`;

export class GameEngine {
  private chat: Chat;

  constructor() {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    this.chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 1,
      },
    });
  }

  async submitGuess(guess: string): Promise<GuessResult | { explanation: string }> {
    const response: GenerateContentResponse = await this.chat.sendMessage({ message: guess });
    const text = response.text || '';

    // Regex to match: [Guess] -> #[Rank] ([Temperature Indicator])
    const match = text.match(/^(.+) -> #(\d+) \((.+)\)$/);

    if (match) {
      const rank = parseInt(match[2], 10);
      const indicatorText = match[3];

      let temp: Temperature = Temperature.COLD;
      if (rank === 1) temp = Temperature.WINNER;
      else if (rank <= 20) temp = Temperature.BURNING_HOT;
      else if (rank <= 100) temp = Temperature.VERY_HOT;
      else if (rank <= 1000) temp = Temperature.HOT;
      else if (rank <= 3000) temp = Temperature.WARMER;

      return {
        word: match[1],
        rank: rank,
        temperature: temp,
        timestamp: Date.now(),
      };
    }

    // If it doesn't match the standard format, it might be an explanation or error
    return { explanation: text };
  }
}
