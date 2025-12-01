/**
 * API Route: Suggest Recipes
 * Uses AI to suggest recipes based on pantry items
 * Falls back to mock recipes if no API key is configured
 */

import { NextRequest, NextResponse } from 'next/server';

// Mock recipe generator
function mockSuggestRecipes() {
  const mockRecipes = [
    {
      name: 'Quick Chicken Stir-Fry',
      ingredients: [
        '1 lb chicken breast, diced',
        '2 cups mixed vegetables',
        '2 tbsp soy sauce',
        '1 tbsp olive oil',
        '2 cups cooked rice',
      ],
      estimated_calories: 520,
      protein_g: 45,
      carbs_g: 55,
      fats_g: 12,
      steps: [
        'Heat oil in a large pan over medium-high heat',
        'Add diced chicken and cook until golden, about 6-8 minutes',
        'Add vegetables and stir-fry for 4-5 minutes',
        'Add soy sauce and cook for 1-2 minutes',
        'Serve over cooked rice',
      ],
    },
    {
      name: 'Simple Veggie Pasta',
      ingredients: [
        '8 oz pasta',
        '2 cups cherry tomatoes, halved',
        '2 cups spinach',
        '3 cloves garlic, minced',
        '2 tbsp olive oil',
        'Salt and pepper to taste',
      ],
      estimated_calories: 420,
      protein_g: 15,
      carbs_g: 68,
      fats_g: 10,
      steps: [
        'Cook pasta according to package directions',
        'Heat olive oil in a pan, add garlic and cook for 1 minute',
        'Add tomatoes and cook until softened, about 5 minutes',
        'Add spinach and cook until wilted',
        'Toss with cooked pasta and season to taste',
      ],
    },
    {
      name: 'Protein-Packed Omelet',
      ingredients: [
        '3 eggs',
        '1/4 cup milk',
        '1/2 cup cheese, shredded',
        '1 cup vegetables (peppers, onions, spinach)',
        '1 tbsp butter',
      ],
      estimated_calories: 380,
      protein_g: 28,
      carbs_g: 8,
      fats_g: 26,
      steps: [
        'Beat eggs with milk in a bowl',
        'Melt butter in a non-stick pan over medium heat',
        'Pour in egg mixture and let cook for 2 minutes',
        'Add vegetables and cheese to one half',
        'Fold omelet and cook for another 2-3 minutes',
      ],
    },
  ];

  // Return 1-2 random recipes
  const count = Math.random() > 0.5 ? 2 : 1;
  return mockRecipes.slice(0, count);
}

// Real AI recipe suggester
async function aiSuggestRecipes(pantryItems: any[], apiKey: string) {
  const itemList = pantryItems
    .map(item => `${item.name} (${item.quantity}, expires in ${item.daysUntilExpiry} days)`)
    .join(', ');

  const systemPrompt = `You are a helpful cooking assistant. Based on the user's pantry items, suggest 1-2 simple recipes that primarily use items that expire soon. For each recipe, return JSON with keys: name, ingredients (array of strings), estimated_calories, protein_g, carbs_g, fats_g, steps (array of 3-5 strings). Return an array of recipe objects. Output ONLY valid JSON. No markdown, no explanation.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Pantry items: ${itemList}` },
        ],
        temperature: 0.8,
      }),
    });

    const data = await response.json();
    const content = data.choices[0].message.content.trim();

    // Remove markdown code blocks if present
    const jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const recipes = JSON.parse(jsonContent);

    return Array.isArray(recipes) ? recipes : [recipes];
  } catch (error) {
    console.error('AI recipe suggestion error:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pantryItems = body.pantryItems || [];

    const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    let recipes;
    if (apiKey && pantryItems.length > 0) {
      try {
        recipes = await aiSuggestRecipes(pantryItems, apiKey);
      } catch (error) {
        console.log('AI recipe suggestion failed, falling back to mock');
        recipes = mockSuggestRecipes();
      }
    } else {
      console.log('No API key found or no pantry items, using mock recipes');
      recipes = mockSuggestRecipes();
    }

    return NextResponse.json({ recipes });
  } catch (error) {
    console.error('Error in suggestRecipe route:', error);
    return NextResponse.json(
      { error: 'Failed to suggest recipes' },
      { status: 500 }
    );
  }
}
