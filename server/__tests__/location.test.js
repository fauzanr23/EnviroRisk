process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");
const { Location, sequelize } = require("../models");

describe("GET /locations", () => {
	beforeAll(async () => {
		await Location.destroy({
			where: {},
			truncate: true,
			restartIdentity: true,
			cascade: true,
		});

		await Location.bulkCreate([
			{ city: "Jakarta", state: "DKI Jakarta" },
			{ city: "Bandung", state: "West Java" },
		]);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	afterAll(async () => {
		await Location.destroy({
			where: {},
			truncate: true,
			restartIdentity: true,
			cascade: true,
		});

		await sequelize.close();
	});

	test("should return all locations", async () => {
		const response = await request(app).get("/locations");

		expect(response.status).toBe(200);
		expect(response.body).toBeInstanceOf(Array);
		expect(response.body).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ city: "Jakarta", state: "DKI Jakarta" }),
				expect.objectContaining({ city: "Bandung", state: "West Java" }),
			]),
		);
	});

	test("should return 500 when findAll throws", async () => {
		jest.spyOn(Location, "findAll").mockRejectedValue(new Error("DB error"));

		const response = await request(app).get("/locations");

		expect(response.status).toBe(500);
		expect(response.body).toHaveProperty("message", "Internal server error");
	});
});
