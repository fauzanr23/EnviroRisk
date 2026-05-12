process.env.NODE_ENV = "test";

jest.mock("axios", () => ({
  get: jest.fn(),
}));

const mockFindOne = jest.fn();
const mockFindOrCreate = jest.fn();

jest.mock("../models", () => ({
  Climate: {
    findOne: mockFindOne,
    findOrCreate: mockFindOrCreate,
  },
}));

const axios = require("axios");
const { Op } = require("sequelize");
const { fetchIQAir, storeIQAirData, fetchAndStore } = require("../services/IQAirservices");

describe("IQAir services", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("fetchIQAir", () => {
    test("should request IQAir data with default country", async () => {
      process.env.IQAIR_API_KEY = "test-key";
      const payload = { status: "success", data: { city: "Bandung" } };
      axios.get.mockResolvedValue({ data: payload });

      const result = await fetchIQAir("Bandung", "West Java");

      expect(axios.get).toHaveBeenCalledWith("http://api.airvisual.com/v2/city", {
        params: {
          city: "Bandung",
          state: "West Java",
          country: "Indonesia",
          key: "test-key",
        },
      });
      expect(result).toEqual(payload);
    });

    test("should rethrow axios error", async () => {
      const err = new Error("network down");
      axios.get.mockRejectedValue(err);

      await expect(fetchIQAir("Bandung", "West Java")).rejects.toBe(err);
    });
  });

  describe("storeIQAirData", () => {
    test("should store climate data using findOrCreate mapping", async () => {
      const input = {
        data: {
          current: {
            pollution: { aqius: 72 },
            weather: {
              ts: "2026-03-24T10:00:00.000Z",
              tp: 29,
              hu: 81,
              heatIndex: 33,
            },
          },
        },
      };
      const storedTuple = [{ id: 1 }, true];
      mockFindOrCreate.mockResolvedValue(storedTuple);

      const result = await storeIQAirData(input, 15);

      expect(mockFindOrCreate).toHaveBeenCalledWith({
        where: {
          LocationId: 15,
          timestamp: "2026-03-24T10:00:00.000Z",
        },
        defaults: {
          LocationId: 15,
          aqi: 72,
          timestamp: "2026-03-24T10:00:00.000Z",
          temperature: 29,
          humidity: 81,
          heatIndex: 33,
        },
      });
      expect(result).toBe(storedTuple);
    });

    test("should rethrow model errors", async () => {
      const err = new Error("db failure");
      mockFindOrCreate.mockRejectedValue(err);

      await expect(
        storeIQAirData(
          {
            data: {
              current: {
                pollution: { aqius: 1 },
                weather: { ts: "t", tp: 1, hu: 1, heatIndex: 1 },
              },
            },
          },
          1
        )
      ).rejects.toBe(err);
    });
  });

  describe("fetchAndStore", () => {
    test("should return cached climate in the current hour", async () => {
      const cachedClimate = { id: 99, aqi: 80 };
      mockFindOne.mockResolvedValue(cachedClimate);

      const result = await fetchAndStore("Bandung", "West Java", 7);

      expect(mockFindOne).toHaveBeenCalledTimes(1);
      const queryArg = mockFindOne.mock.calls[0][0];
      expect(queryArg.where.LocationId).toBe(7);
      expect(queryArg.where.createdAt[Op.gte]).toBeInstanceOf(Date);
      expect(queryArg.where.createdAt[Op.lt]).toBeInstanceOf(Date);
      expect(queryArg.order).toEqual([["createdAt", "DESC"]]);
      expect(result).toEqual([cachedClimate, false]);
      expect(axios.get).not.toHaveBeenCalled();
      expect(mockFindOrCreate).not.toHaveBeenCalled();
    });

    test("should fetch and store when cache is missing", async () => {
      process.env.IQAIR_API_KEY = "test-key";
      mockFindOne.mockResolvedValue(null);
      axios.get.mockResolvedValue({
        data: {
          data: {
            current: {
              pollution: { aqius: 45 },
              weather: {
                ts: "2026-03-24T11:00:00.000Z",
                tp: 30,
                hu: 79,
                heatIndex: 34,
              },
            },
          },
        },
      });

      const storedTuple = [{ id: 100 }, true];
      mockFindOrCreate.mockResolvedValue(storedTuple);

      const result = await fetchAndStore("Bandung", "West Java", 2, "Indonesia");

      expect(axios.get).toHaveBeenCalledTimes(1);
      expect(mockFindOrCreate).toHaveBeenCalledTimes(1);
      expect(result).toBe(storedTuple);
    });
  });
});
