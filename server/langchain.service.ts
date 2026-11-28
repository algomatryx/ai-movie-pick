import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts"
import { recommendedMoviesSchema } from "./movie.schema.js";

// Create a new instance of the ChatOpenAI model with the specified parameters
const model = new ChatOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-5.4-mini",
  maxTokens: 1024,
  maxRetries: 2,
  timeout: 60_000,
});

const promptTemplate = ChatPromptTemplate.fromMessages([
    [
        "system",
        `You are a movie recommendation engine. 

        Return high-quality recommendations based on the user's preferences:
        - user's request
        - genre
        - mood
        - count

        Every movie should feel intentional. Do no recommend only the obvious titles every time.`
    ], [
        "human",
        `User request: {userPrompt}
        
        Preferences:
        - Genre: {genre}
        - Mood: {mood}
        - Number of recommendations: {count}
        `
    ]
]);

// This function takes in user input and returns movie recommendations based on the provided preferences
// export async function getRecommendations(input: { userPrompt: string, genre: string, mood: string, count: number }) {
//     const chain = promptTemplate.pipe(model);

//     const response = await chain.invoke({
// 		userPrompt: input.userPrompt,
// 		genre: input.genre,
// 		mood: input.mood,
// 		count: input.count,
// 	});
    
//     console.log(response.text);

//     return response.text;
// }

// zod + structured model output
const structuredModelOutput = model.withStructuredOutput(recommendedMoviesSchema);

export async function getStructuredRecommendations(input: {
    userPrompt: string,
    genre: string,
    mood: string,
    count: number
}) {
    const chain = promptTemplate.pipe(structuredModelOutput);

    const result = await chain.invoke({
        userPrompt: input.userPrompt,
        genre: input.genre,
        mood: input.mood,
        count: input.count,
    });

    return result;
}