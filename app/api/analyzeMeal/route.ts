/**
 * API Route: Analyze Meal
 * Uses AI to estimate calories, macros, and health score
 * Falls back to mock data if no API key is configured
 */

import { NextRequest, NextResponse } from 'next/server';

// Mock meal analyzer for when no API key is set
function mockAnalyzeMeal(description: string, hasImage: boolean = false) {
  // Generate semi-realistic estimates based on description length and keywords
  const words = description.toLowerCase().split(' ');
  let calories = 400;
  let protein = 25;
  let carbs = 40;
  let fats = 15;
  let healthScore = 70;
  let mealDescription = description;

  // If image, generate a mock description
  if (hasImage) {
    const mockMeals = [
      'Grilled chicken breast with quinoa and roasted vegetables',
      'Salmon fillet with brown rice and steamed broccoli',
      'Vegetable stir-fry with tofu and noodles',
      'Turkey sandwich on whole grain bread with side salad',
      'Pasta with marinara sauce and grilled vegetables',
      'Beef burger with sweet potato fries',
      'Greek salad with grilled chicken and pita bread',
      'Sushi rolls with edamame and miso soup'
    ];
    mealDescription = mockMeals[Math.floor(Math.random() * mockMeals.length)];
  }

  // Adjust based on keywords
  if (words.some(w => ['chicken', 'turkey', 'fish'].includes(w))) {
    protein += 20;
    calories += 100;
    healthScore += 5;
  }
  if (words.some(w => ['beef', 'pork', 'bacon'].includes(w))) {
    protein += 15;
    fats += 10;
    calories += 150;
    healthScore -= 5;
  }
  if (words.some(w => ['rice', 'pasta', 'bread', 'potato'].includes(w))) {
    carbs += 30;
    calories += 120;
  }
  if (words.some(w => ['salad', 'vegetable', 'broccoli', 'spinach'].includes(w))) {
    healthScore += 15;
    carbs += 10;
  }
  if (words.some(w => ['fried', 'crispy', 'butter'].includes(w))) {
    fats += 15;
    calories += 100;
    healthScore -= 10;
  }
  if (words.some(w => ['grilled', 'steamed', 'baked'].includes(w))) {
    healthScore += 10;
  }

  // Add some randomness
  calories += Math.floor(Math.random() * 100) - 50;
  protein += Math.floor(Math.random() * 10) - 5;
  carbs += Math.floor(Math.random() * 15) - 7;
  fats += Math.floor(Math.random() * 8) - 4;

  // Ensure reasonable bounds
  healthScore = Math.max(20, Math.min(95, healthScore));
  calories = Math.max(100, calories);
  protein = Math.max(5, protein);
  carbs = Math.max(10, carbs);
  fats = Math.max(5, fats);

  return {
    description: mealDescription,
    calories: Math.round(calories),
    protein_g: Math.round(protein),
    carbs_g: Math.round(carbs),
    fats_g: Math.round(fats),
    healthScore: Math.round(healthScore),
  };
}

// Real AI analyzer using OpenAI Vision
async function aiAnalyzeMeal(description: string, image: string | null, apiKey: string) {
  const systemPrompt = image
    ? `You are a nutrition assistant analyzing a meal photo. First, describe what you see in the meal (be specific about foods visible). Then estimate calories, protein (g), carbs (g), and fats (g) based on typical portions. Also provide a health score from 0-100 based on nutritional value and balance. Output ONLY valid JSON with keys: description, calories, protein_g, carbs_g, fats_g, healthScore. No markdown, no explanation.`
    : `You are a nutrition assistant. Estimate calories, protein (g), carbs (g), and fats (g) for this meal description. Consider typical portions. Also provide a health score from 0-100 based on nutritional value and balance. Output ONLY valid JSON with keys: description, calories, protein_g, carbs_g, fats_g, healthScore. No markdown, no explanation.`;

  try {
    const messages: any[] = [
      { role: 'system', content: systemPrompt }
    ];

    if (image) {
      // Use GPT-4 Vision for image analysis
      messages.push({
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Analyze this meal and provide nutritional information.'
          },
          {
            type: 'image_url',
            image_url: {
              url: image,
              detail: 'low' // Use 'low' for faster, cheaper analysis
            }
          }
        ]
      });
    } else {
      messages.push({ role: 'user', content: description });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: image ? 'gpt-4o' : 'gpt-3.5-turbo', // Use gpt-4o for images
        messages,
        temperature: 0.7,
        max_tokens: image ? 500 : 200,
      }),
    });

    const data = await response.json();

    if (data.error) {
      console.error('OpenAI API error:', data.error);
      throw new Error(data.error.message || 'OpenAI API error');
    }

    const content = data.choices[0].message.content.trim();

    // Remove markdown code blocks if present
    const jsonContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(jsonContent);

    return {
      description: result.description || description,
      calories: result.calories,
      protein_g: result.protein_g,
      carbs_g: result.carbs_g,
      fats_g: result.fats_g,
      healthScore: result.healthScore,
    };
  } catch (error) {
    console.error('AI analysis error:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { description, image, userSettings } = await request.json();

    if (!description && !image) {
      return NextResponse.json(
        { error: 'Description or image is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    let result;
    if (apiKey) {
      try {
        result = await aiAnalyzeMeal(description, image, apiKey);
      } catch (error) {
        console.log('AI analysis failed, falling back to mock');
        result = mockAnalyzeMeal(description, !!image);
      }
    } else {
      console.log('No API key found, using mock analyzer');
      result = mockAnalyzeMeal(description, !!image);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in analyzeMeal route:', error);
    return NextResponse.json(
      { error: 'Failed to analyze meal' },
      { status: 500 }
    );
  }
}
