process.env.NODE_ENV = "test";

const mockFetchAndStore = jest.fn();
const mockGenerateAqiRec = jest.fn();

jest.mock("../services/IQAirservices", () => ({
	fetchAndStore: mockFetchAndStore,
}));

jest.mock("../services/recommendationsServices", () => ({
	generateAqiRec: mockGenerateAqiRec,
}));

const request = require("supertest");
const app = require("../app");
const { signToken } = require("../helpers/jwt");
const { User, Location, sequelize } = require("../models");

let user;
let userToken;

beforeAll(async () => {
	await User.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

	await Location.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

	const location = await Location.create({
		city: "Semarang",
		state: "Central Java",
	});

	user = await User.create({
		firstName: "Home",
		lastName: "User",
		email: "home-user@email.com",
		password: "secret123",
		role: "User",
		LocationId: location.id,
	});

	userToken = signToken({
		id: user.id,
		email: user.email,
		role: user.role,
	});
});

beforeEach(() => {
	mockFetchAndStore.mockReset();
	mockGenerateAqiRec.mockReset();
});

afterAll(async () => {
	await User.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

	await Location.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

	await sequelize.close();
});

describe("GET /home", () => {
	test("should return location, envData, and recommendation", async () => {
		mockFetchAndStore.mockResolvedValue([
			{
				id: 1,
				LocationId: user.LocationId,
				aqi: 60,
				timestamp: "2026-03-22T10:00:00.000Z",
				temperature: 31,
				humidity: 75,
				heatIndex: 38,
			},
			true,
		]);

		mockGenerateAqiRec.mockResolvedValue({
			id: 1,
			riskLevel: "Moderate",
			actionType: "Monitor",
			description: "Advise vulnerable residents to reduce outdoor activity.",
			cached: true,
		});

		const response = await request(app)
			.get("/home")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("locations");
		expect(response.body).toHaveProperty("envData", expect.any(Array));
		expect(response.body).toHaveProperty("recommendation");
		expect(response.body).toHaveProperty("meta");
		expect(response.body.locations).toHaveProperty("city", "Semarang");
		expect(response.body.recommendation).toHaveProperty("riskLevel", "Moderate");
		expect(response.body.meta).toHaveProperty("recommendationCached", true);
		expect(mockFetchAndStore).toHaveBeenCalledTimes(1);
		expect(mockGenerateAqiRec).toHaveBeenCalledTimes(1);
	});

	test("should support non-array envData payload", async () => {
		const singleClimate = {
			id: 1,
			LocationId: user.LocationId,
			aqi: 49,
			timestamp: "2026-03-22T11:00:00.000Z",
			temperature: 29,
			humidity: 70,
			heatIndex: 33,
		};

		mockFetchAndStore.mockResolvedValue(singleClimate);
		mockGenerateAqiRec.mockResolvedValue({
			riskLevel: "Low",
			actionType: "Maintain",
			description: "Air quality is stable.",
			cached: false,
		});

		const response = await request(app)
			.get("/home")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(mockGenerateAqiRec).toHaveBeenCalledWith(singleClimate, expect.any(Object));
		expect(response.body.meta).toHaveProperty("recommendationCached", false);
	});

	test("should return 401 when token is missing", async () => {
		const response = await request(app).get("/home");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when token is invalid", async () => {
		const response = await request(app)
			.get("/home")
			.set("Authorization", "Bearer invalid-token");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 500 when fetchAndStore throws", async () => {
		mockFetchAndStore.mockRejectedValue(new Error("service unavailable"));

		const response = await request(app)
			.get("/home")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(500);
		expect(response.body).toHaveProperty("message", "Internal server error");
	});

	test("should return 404 when user is missing in controller", async () => {
		jest
			.spyOn(User, "findByPk")
			.mockResolvedValueOnce(user)
			.mockResolvedValueOnce(null);

		const response = await request(app)
			.get("/home")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "User not found");
	});

	test("should return 404 when location is missing", async () => {
		jest.spyOn(Location, "findByPk").mockResolvedValueOnce(null);

		const response = await request(app)
			.get("/home")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "Location not found");
	});

	test("should return 401 when authorization type is not bearer", async () => {
		const response = await request(app)
			.get("/home")
			.set("Authorization", "Basic abc123");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when bearer token is empty", async () => {
		const response = await request(app)
			.get("/home")
			.set("Authorization", "Bearer");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});
