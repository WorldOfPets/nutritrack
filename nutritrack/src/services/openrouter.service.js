const fs = require('fs');
const path = require('path');
const axios = require('axios');
const config = require('../config/index');
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

/**
 * Analyze a food image using OpenRouter Vision API.
 * @param {string} imagePath - Path to the image file
 * @returns {Promise<object>} Parsed nutritional data
 */
async function analyzeImage(imagePath) {
  // Read image and convert to Base64
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');
  const ext = path.extname(imagePath).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const dataUri = `data:${mimeType};base64,${base64Image}`;

  const systemPrompt = `Ты — нутрициолог. Проанализируй изображение еды и верни ТОЛЬКО валидный JSON без пояснений, markdown или лишних символов:
{
  "food_name": "string (название продукта/блюда на русском)",
  "kcal_per_100g": number,
  "protein_per_100g": number,
  "carbs_per_100g": number,
  "fat_per_100g": number,
  "confidence": "high|medium|low"
}`;

  try {
    const response = await axios.post(
      config.openrouter.endpoint,
      {
        model: config.openrouter.model,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Что это за блюдо? Оцени КБЖУ на 100г.' },
              { type: 'image_url', image_url: { url: dataUri } },
            ],
          },
        ],
        max_tokens: config.openrouter.maxTokens,
        temperature: config.openrouter.temperature,
      },
      {
        headers: {
          'Authorization': `Bearer ${config.openrouter.apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': config.appUrl,
        },
        timeout: config.openrouter.timeout,
      }
    );

    // Extract JSON from response
    const content = response.data.choices[0].message.content;
    return parseResponse(content);
  } catch (err) {
    logger.error('OpenRouter API call failed', {
      status: err.response?.status,
      message: err.message,
    });

    if (err.code === 'ECONNABORTED') {
      throw new AppError('AI analysis timed out. Please try again.', 504);
    }
    if (err.response?.status === 429) {
      throw new AppError('AI analysis quota exceeded. Please try later.', 429);
    }
    throw new AppError('Failed to analyze image. Please try manual entry.', 502);
  }
}

/**
 * Parse and validate the JSON response from OpenRouter.
 * @param {string} content - Raw response text
 * @returns {object} Parsed nutritional data
 */
function parseResponse(content) {
  let json;

  // Try to extract JSON from potential markdown code blocks
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    try {
      json = JSON.parse(jsonMatch[1].trim());
    } catch {
      // Fall through to direct parse
    }
  }

  // Direct JSON parse
  if (!json) {
    try {
      json = JSON.parse(content.trim());
    } catch (err) {
      logger.error('Failed to parse OpenRouter response', { content });
      throw new AppError('Failed to parse AI analysis result.', 502);
    }
  }

  // Validate required fields
  const required = ['food_name', 'kcal_per_100g', 'protein_per_100g', 'carbs_per_100g', 'fat_per_100g', 'confidence'];
  for (const field of required) {
    if (json[field] === undefined || json[field] === null) {
      logger.warn('OpenRouter response missing field', { field, json });
      throw new AppError('AI analysis returned incomplete data.', 502);
    }
  }

  // Validate confidence value
  if (!['high', 'medium', 'low'].includes(json.confidence)) {
    json.confidence = 'low';
  }

  // Normalize numeric fields
  return {
    food_name: String(json.food_name),
    kcal_per_100g: Number(json.kcal_per_100g) || 0,
    protein_per_100g: Number(json.protein_per_100g) || 0,
    carbs_per_100g: Number(json.carbs_per_100g) || 0,
    fat_per_100g: Number(json.fat_per_100g) || 0,
    confidence: json.confidence,
  };
}

module.exports = { analyzeImage };
