process.env.NODE_ENV = "test";

const mockGenerateContent = jest.fn();

jest.mock("@google/genai", () => ({
  GoogleGenAI: jest.fn(() => ({
    models: {
      generateContent: mockGenerateContent,
    },
  })),
}));

const mockDengueFindOne = jest.fn();
const mockDengueCount = jest.fn();
const mockDengueCreate = jest.fn();
const mockAqiFindOne = jest.fn();
const mockAqiCreate = jest.fn();

jest.mock("../models", () => ({
  DengueRecommendation: {
    findOne: mockDengueFindOne,
    count: mockDengueCount,
    create: mockDengueCreate,
  },
  AqiRecommendation: {
    findOne: mockAqiFindOne,
    create: mockAqiCreate,
  },
}));

const { Op } = require("sequelize");
const {
  generateDengueRec,
  generateAqiRec,
} = require("../services/recommendationsServices");

describe("recommendations services", () => {
  const dengueData = [{ date: "2026-03-24", cases: 10 }];
  const climateData = {
    aqi: 140,
    temperature: 31,
    humidity: 76,
    heatIndex: 35,
    timestamp: "2026-03-24T12:00:00.000Z",
  };
  const locationData = { id: 11, city: "Surabaya" };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateDengueRec", () => {
    test("should return cached recommendation for the same hour", async () => {
      const cached = {
        get: jest.fn(() => ({
          id: 88,
          riskLevel: "medium",
          actionType: "Observe",
          description: "Cached recommendation",
        })),
      };
      mockDengueFindOne.mockResolvedValue(cached);

      const result = await generateDengueRec(
        dengueData,
        climateData,
        locationData,
        9,
        3
      );

      expect(mockDengueFindOne).toHaveBeenCalledTimes(1);
      const whereArg = mockDengueFindOne.mock.calls[0][0].where;
      expect(whereArg.UserId).toBe(3);
      expect(whereArg.createdAt[Op.gte]).toBeInstanceOf(Date);
      expect(whereArg.createdAt[Op.lt]).toBeInstanceOf(Date);
      expect(mockDengueCount).not.toHaveBeenCalled();
      expect(mockGenerateContent).not.toHaveBeenCalled();
      expect(result).toEqual({
        id: 88,
        riskLevel: "medium",
        actionType: "Observe",
        description: "Cached recommendation",
        cached: true,
      });
    });

    test("should enforce daily generation limit", async () => {
      mockDengueFindOne.mockResolvedValue(null);
      mockDengueCount.mockResolvedValue(5);

      await expect(
        generateDengueRec(dengueData, climateData, locationData, 9, 3)
      ).rejects.toEqual({
        name: "BadRequest",
        message: "Daily recommendation limit reached (5 per day)",
      });

      expect(mockGenerateContent).not.toHaveBeenCalled();
      expect(mockDengueCreate).not.toHaveBeenCalled();
    });

    test("should create recommendation from fenced JSON response", async () => {
      mockDengueFindOne.mockResolvedValue(null);
      mockDengueCount.mockResolvedValue(2);
      mockGenerateContent.mockResolvedValue({
        text: () =>
          "```json\n{\"riskScore\":0.82,\"riskLevel\":\"high\",\"actionType\":\"Intervene\",\"description\":\"Fogging now\"}\n```",
      });
      const created = {
        get: jest.fn(() => ({
          id: 100,
          riskScore: 0.82,
          riskLevel: "high",
          actionType: "Intervene",
          description: "Fogging now",
          UserId: 3,
        })),
      };
      mockDengueCreate.mockResolvedValue(created);

      const result = await generateDengueRec(
        dengueData,
        climateData,
        locationData,
        9,
        3
      );

      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      expect(mockDengueCreate).toHaveBeenCalledWith({
        riskScore: 0.82,
        riskLevel: "high",
        actionType: "Intervene",
        description: "Fogging now",
        UserId: 3,
      });
      expect(result).toEqual({
        id: 100,
        riskScore: 0.82,
        riskLevel: "high",
        actionType: "Intervene",
        description: "Fogging now",
        UserId: 3,
        cached: false,
      });
    });

    test("should throw BadRequest when gemini response is not text", async () => {
      mockDengueFindOne.mockResolvedValue(null);
      mockDengueCount.mockResolvedValue(0);
      mockGenerateContent.mockResolvedValue({ text: 123 });

      await expect(
        generateDengueRec(dengueData, climateData, locationData, 9, 3)
      ).rejects.toEqual({
        name: "BadRequest",
        message: "Invalid Gemini response format",
      });
    });
  });

  describe("generateAqiRec", () => {
    test("should return cached AQI recommendation", async () => {
      const cached = {
        get: jest.fn(() => ({
          id: 77,
          riskLevel: "Moderate",
          actionType: "Mask",
          description: "Use masks outdoors",
        })),
      };
      mockAqiFindOne.mockResolvedValue(cached);

      const result = await generateAqiRec(climateData, locationData);

      expect(mockAqiFindOne).toHaveBeenCalledTimes(1);
      const whereArg = mockAqiFindOne.mock.calls[0][0].where;
      expect(whereArg.LocationId).toBe(11);
      expect(whereArg.createdAt[Op.gte]).toBeInstanceOf(Date);
      expect(whereArg.createdAt[Op.lt]).toBeInstanceOf(Date);
      expect(mockGenerateContent).not.toHaveBeenCalled();
      expect(result).toEqual({
        id: 77,
        riskLevel: "Moderate",
        actionType: "Mask",
        description: "Use masks outdoors",
        cached: true,
      });
    });

    test("should create AQI recommendation from plain JSON response", async () => {
      mockAqiFindOne.mockResolvedValue(null);
      mockGenerateContent.mockResolvedValue({
        text: "{\"riskLevel\":\"Unhealthy\",\"actionType\":\"Limit activities\",\"description\":\"Reduce outdoor exposure\"}",
      });
      const created = {
        get: jest.fn(() => ({
          id: 55,
          riskLevel: "Unhealthy",
          actionType: "Limit activities",
          description: "Reduce outdoor exposure",
          LocationId: 11,
        })),
      };
      mockAqiCreate.mockResolvedValue(created);

      const result = await generateAqiRec(climateData, locationData);

      expect(mockAqiCreate).toHaveBeenCalledWith({
        riskLevel: "Unhealthy",
        actionType: "Limit activities",
        description: "Reduce outdoor exposure",
        LocationId: 11,
      });
      expect(result).toEqual({
        id: 55,
        riskLevel: "Unhealthy",
        actionType: "Limit activities",
        description: "Reduce outdoor exposure",
        LocationId: 11,
        cached: false,
      });
    });

    test("should rethrow JSON parse errors", async () => {
      mockAqiFindOne.mockResolvedValue(null);
      mockGenerateContent.mockResolvedValue({ text: "not-json" });

      await expect(generateAqiRec(climateData, locationData)).rejects.toBeInstanceOf(
        SyntaxError
      );
    });
  });
});
