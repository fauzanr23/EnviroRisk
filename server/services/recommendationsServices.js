const { GoogleGenAI } = require("@google/genai");
const { DengueRecommendation, AqiRecommendation } = require("../models");
const { Op } = require("sequelize");

const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

const parseGeminiJson = (response) => {
  const rawText =
    typeof response?.text === "function" ? response.text() : response?.text;

  if (typeof rawText !== "string") {
    throw { name: "BadRequest", message: "Invalid Gemini response format" };
  }

  const fencedMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const jsonString = fencedMatch ? fencedMatch[1].trim() : rawText.trim();

  return JSON.parse(jsonString);
};

const getCurrentHourRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setMinutes(0, 0, 0);

  const end = new Date(start);
  end.setHours(end.getHours() + 1);

  return { start, end };
};

const getCurrentDayRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

const generateDengueRec = async (
  dengueData,
  climateData,
  locationData,
  averageCases,
  userId
) => {
  try {
    const { start, end } = getCurrentHourRange();
    const cachedRecommendation = await DengueRecommendation.findOne({
      where: {
        UserId: userId,
        createdAt: {
          [Op.gte]: start,
          [Op.lt]: end,
        },
      },
      order: [["createdAt", "DESC"]],
    });

    if (cachedRecommendation) {
      return {
        ...cachedRecommendation.get({ plain: true }),
        cached: true,
      };
    }

    const { start: dayStart, end: dayEnd } = getCurrentDayRange();
    const todayCount = await DengueRecommendation.count({
      where: {
        UserId: userId,
        createdAt: {
          [Op.gte]: dayStart,
          [Op.lt]: dayEnd,
        },
      },
    });

    if (todayCount >= 5) {
      throw {
        name: "BadRequest",
        message: "Daily recommendation limit reached (5 per day)",
      };
    }

    const prompt = `
        You are a public health AI assistant.

Your task is to analyze environmental and dengue data to assess dengue outbreak risk and provide actionable recommendations. Consider the dates between the dengue data and climate data

INPUT DATA:

* City: ${locationData.city}
* Temperature: ${climateData.temperature} Celcius
* Humidity: ${climateData.humidity}
* Average dengue cases from 7 newest date: ${averageCases}
* Latest dengue data: ${dengueData[0].date}
* Climate data timestamp: ${climateData.timestamp}

INSTRUCTIONS:

1. Calculate a dengue risk score between 0 and 1.
2. Assign a risk level:

   * risk level <= 0.3 → "low"

   * risk level > 0.3 AND risk level <=0.7 → "medium"

   * risk level> 0.7 → "high"
3. Provide 1 clear and actionable recommendation for community health workers.

OUTPUT FORMAT (STRICT):
Return ONLY a valid JSON object. Do NOT include explanations, markdown, or extra text.

{
"riskScore": number,
"riskLevel": "low" | "medium" | "high",
"actionType": string,
"description": string,
}
`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });
    const data = parseGeminiJson(response);
    

    const recommendation = await DengueRecommendation.create({
      riskScore: data.riskScore,
      riskLevel: data.riskLevel,
      actionType: data.actionType,
      description: data.description,
      UserId: userId
    });
    return {
      ...recommendation.get({ plain: true }),
      cached: false,
    };
  } catch (error) {
    throw error;
  }
};

const generateAqiRec = async (climateData, locationData) => {
  try {
    const { start, end } = getCurrentHourRange();
    const cachedRecommendation = await AqiRecommendation.findOne({
      where: {
        LocationId: locationData.id,
        createdAt: {
          [Op.gte]: start,
          [Op.lt]: end,
        },
      },
      order: [["createdAt", "DESC"]],
    });

    if (cachedRecommendation) {
      return {
        ...cachedRecommendation.get({ plain: true }),
        cached: true,
      };
    }

    const prompt = `
        You are a public health AI assistant.

Your task is to analyze data of a certain city to assess risk from the combination of AQI (Air Quality Index) with other climate data and provide actionable recommendations.

INPUT DATA:

* City: ${locationData.city}
* AQI (US Standard): ${climateData.aqi}
* Temperature: ${climateData.temperature} Celcius
* Humidity: ${climateData.humidity}
* Heat Index: ${climateData.heatIndex}

INSTRUCTIONS:

1. Assign a risk level:

   * AQI <= 50 --> "No Risk"
   * AQI > 50 AND AQI <= 100 --> "Moderate"
   * AQI > 100 AND AQI <= 150 --> "Unhealthy for Sensitive Groups"
   * AQI > 150 AND AQI <= 200 --> "Unhealthy"
   * AQI > 200 AND AQI <= 300 --> "Very Unhealthy"
   * AQI > 300 --> "Hazardous"

2. Provide 1 clear and actionable recommendation for community health workers.

OUTPUT FORMAT (STRICT):
Return ONLY a valid JSON object. Do NOT include explanations, markdown, or extra text.

{
"riskLevel": "No Risk" | "Moderate" | "Unhealthy for Sensitive Groups" | "Unhealthy" | "Very Unhealthy" | "Hazardous"
"actionType": string,
"description": string,
}
`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: prompt,
    });
    const data = parseGeminiJson(response);
    
    const recommendation = await AqiRecommendation.create({
      riskLevel: data.riskLevel,
      actionType: data.actionType,
      description: data.description,
      LocationId: locationData.id,
    });
    return {
      ...recommendation.get({ plain: true }),
      cached: false,
    };
  } catch (error) {
    throw error;
  }
};

module.exports = { generateDengueRec, generateAqiRec };
