/**
 * API Route: Analyze Pantry Item
 * Uses AI to identify pantry items from photos and auto-fill details
 * Falls back to mock data if no API key is configured
 */

import { NextRequest, NextResponse } from 'next/server';

// Mock pantry item analyzer
function mockAnalyzePantryItem() {
  const mockItems = [
    { name: 'Chicken Breast', category: 'Meat', quantity: '1 lb', daysUntilExpiry: 3 },
    { name: 'Fresh Spinach', category: 'Produce', quantity: '1 bag', daysUntilExpiry: 5 },
    { name: 'Whole Milk', category: 'Dairy', quantity: '1 gallon', daysUntilExpiry: 7 },
    { name: 'Brown Rice', category: 'Grains', quantity: '2 lbs', daysUntilExpiry: 180 },
    { name: 'Potato Chips', category: 'Snacks', quantity: '1 bag', daysUntilExpiry: 30 },
    { name: 'Soy Sauce', category: 'Condiments', quantity: '12 oz', daysUntilExpiry: 365 },
    { name: 'Ground Beef', category: 'Meat', quantity: '1 lb', daysUntilExpiry: 2 },
    { name: 'Strawberries', category: 'Produce', quantity: '1 container', daysUntilExpiry: 4 },
    { name: 'Cheddar Cheese', category: 'Dairy', quantity: '8 oz', daysUntilExpiry: 14 },
    { name: 'Pasta', category: 'Grains', quantity: '1 lb', daysUntilExpiry: 365 },
  ];

  return mockItems[Math.floor(Math.random() * mockItems.length)];
}

// Real AI analyzer using OpenAI Vision
async function aiAnalyzePantryItem(image: string, apiKey: string) {
  const systemPrompt = `You are a pantry management assistant analyzing a food product photo. Identify the item and provide:
1. name: The specific product name (e.g., "Chicken Breast", "Milk", "Strawberries")
2. category: One of: Meat, Produce, Dairy, Grains, Snacks, Condiments, or Other
3. quantity: Estimated quantity with unit (e.g., "1 lb", "500g", "1 gallon", "12 oz")
4. daysUntilExpiry: Estimated days until typical expiry (e.g., fresh meat: 2-3, milk: 7, rice: 180, canned goods: 365)

Output ONLY valid JSON with keys: name, category, quantity, daysUntilExpiry. No markdown, no explanation.`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this pantry item and provide details.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: image,
                  detail: 'low'
                }
              }
            ]
          }
        ],
        temperature: 0.5,
        max_tokens: 300,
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
      name: result.name,
      category: result.category,
      quantity: result.quantity,
      daysUntilExpiry: result.daysUntilExpiry,
    };
  } catch (error) {
    console.error('AI analysis error:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json(
        { error: 'Image is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY || process.env.NEXT_PUBLIC_OPENAI_API_KEY;

    let result;
    if (apiKey) {
      try {
        result = await aiAnalyzePantryItem(image, apiKey);
      } catch (error) {
        console.log('AI analysis failed, falling back to mock');
        result = mockAnalyzePantryItem();
      }
    } else {
      console.log('No API key found, using mock analyzer');
      result = mockAnalyzePantryItem();
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in analyzePantryItem route:', error);
    return NextResponse.json(
      { error: 'Failed to analyze pantry item' },
      { status: 500 }
    );
  }
}
