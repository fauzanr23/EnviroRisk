process.env.NODE_ENV = "test";

const mockFetchIQAir = jest.fn();
const mockGenerateDengueRec = jest.fn();

jest.mock("../services/IQAirservices", () => ({
	fetchIQAir: mockFetchIQAir,
}));

jest.mock("../services/recommendationsServices", () => ({
	generateDengueRec: mockGenerateDengueRec,
}));

const request = require("supertest");
const app = require("../app");
const { signToken } = require("../helpers/jwt");
const { DengueRecommendation, Dengue, User, Location, sequelize } = require("../models");

let user;
let userToken;
let emptyUser;
let emptyUserToken;
let recommendationToDelete;

beforeAll(async () => {
	await DengueRecommendation.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

	await Dengue.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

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
		city: "Surabaya",
		state: "East Java",
	});

	user = await User.create({
		firstName: "Rec",
		lastName: "User",
		email: "rec-user@email.com",
		password: "secret123",
		role: "User",
		LocationId: location.id,
	});

	emptyUser = await User.create({
		firstName: "No",
		lastName: "Dengue",
		email: "no-dengue@email.com",
		password: "secret123",
		role: "User",
		LocationId: location.id,
	});

	userToken = signToken({
		id: user.id,
		email: user.email,
		role: user.role,
	});

	emptyUserToken = signToken({
		id: emptyUser.id,
		email: emptyUser.email,
		role: emptyUser.role,
	});

	await Dengue.bulkCreate([
		{ date: "2026-03-20", cases: 5, LocationId: location.id, UserId: user.id },
		{ date: "2026-03-19", cases: 6, LocationId: location.id, UserId: user.id },
		{ date: "2026-03-18", cases: 7, LocationId: location.id, UserId: user.id },
		{ date: "2026-03-17", cases: 8, LocationId: location.id, UserId: user.id },
		{ date: "2026-03-16", cases: 9, LocationId: location.id, UserId: user.id },
		{ date: "2026-03-15", cases: 10, LocationId: location.id, UserId: user.id },
		{ date: "2026-03-14", cases: 11, LocationId: location.id, UserId: user.id },
	]);

	await DengueRecommendation.bulkCreate([
		{
			riskScore: 1,
			riskLevel: "low",
			UserId: user.id,
			actionType: "Observe",
			description: "Keep monitoring.",
			createdAt: new Date("2026-03-10T10:00:00.000Z"),
			updatedAt: new Date("2026-03-10T10:00:00.000Z"),
		},
		{
			riskScore: 1,
			riskLevel: "high",
			UserId: user.id,
			actionType: "Intervene",
			description: "Immediate vector control.",
			createdAt: new Date("2026-03-20T10:00:00.000Z"),
			updatedAt: new Date("2026-03-20T10:00:00.000Z"),
		},
	]);

	recommendationToDelete = await DengueRecommendation.create({
		riskScore: 1,
		riskLevel: "low",
		UserId: user.id,
		actionType: "DeleteMe",
		description: "Delete target.",
		createdAt: new Date("2026-03-05T10:00:00.000Z"),
		updatedAt: new Date("2026-03-05T10:00:00.000Z"),
	});
});

beforeEach(() => {
	mockFetchIQAir.mockReset();
	mockGenerateDengueRec.mockReset();
});

afterAll(async () => {
	await DengueRecommendation.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

	await Dengue.destroy({
		where: {},
		truncate: true,
		restartIdentity: true,
		cascade: true,
	});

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

describe("GET /recommendations/dengue", () => {
	test("should get user recommendation list", async () => {
		const response = await request(app)
			.get("/recommendations/dengue")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("page", 1);
		expect(response.body).toHaveProperty("data", expect.any(Array));
		expect(response.body).toHaveProperty("totalData", 3);
	});

	test("should support filter, sort, and pagination query", async () => {
		const response = await request(app)
			.get("/recommendations/dengue?filter=low&sort=-createdAt&page=1&limit=1")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("page", 1);
		expect(response.body).toHaveProperty("dataPerPage", 1);
		expect(response.body).toHaveProperty("totalData", 2);
		expect(response.body.data).toHaveLength(1);
		expect(response.body.data[0]).toHaveProperty("riskLevel", "low");
	});

	test("should support ascending sort syntax", async () => {
		const response = await request(app)
			.get("/recommendations/dengue?sort=createdAt")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body.data).toHaveLength(3);
		expect(new Date(response.body.data[0].createdAt).getTime()).toBeLessThanOrEqual(
			new Date(response.body.data[1].createdAt).getTime(),
		);
	});

	test("should return 401 when token missing", async () => {
		const response = await request(app).get("/recommendations/dengue");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when authorization type is invalid", async () => {
		const response = await request(app)
			.get("/recommendations/dengue")
			.set("Authorization", "Basic abc123");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});

describe("GET /recommendations/latest", () => {
	test("should get latest recommendation by createdAt", async () => {
		const response = await request(app)
			.get("/recommendations/latest")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("riskLevel", "high");
		expect(response.body).toHaveProperty("actionType", "Intervene");
	});

	test("should return 401 when token invalid", async () => {
		const response = await request(app)
			.get("/recommendations/latest")
			.set("Authorization", "Bearer wrong-token");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});

describe("POST /recommendations/generate", () => {
	test("should generate recommendation successfully", async () => {
		mockFetchIQAir.mockResolvedValue({
			temperature: 31,
			humidity: 78,
			timestamp: "2026-03-21T01:00:00.000Z",
		});

		mockGenerateDengueRec.mockResolvedValue({
			id: 99,
			riskScore: 1,
			riskLevel: "high",
			actionType: "Prevention",
			description: "Do source reduction now.",
			UserId: user.id,
			cached: false,
		});

		const response = await request(app)
			.post("/recommendations/generate")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(201);
		expect(response.body).toHaveProperty("riskLevel", "high");
		expect(mockFetchIQAir).toHaveBeenCalledTimes(1);
		expect(mockGenerateDengueRec).toHaveBeenCalledTimes(1);
	});

	test("should return 200 when recommendation is served from cache", async () => {
		mockFetchIQAir.mockResolvedValue({
			temperature: 31,
			humidity: 78,
			timestamp: "2026-03-21T01:00:00.000Z",
		});

		mockGenerateDengueRec.mockResolvedValue({
			id: 101,
			riskScore: 0.7,
			riskLevel: "medium",
			actionType: "Monitoring",
			description: "Reuse last recommendation within hour.",
			UserId: user.id,
			cached: true,
		});

		const response = await request(app)
			.post("/recommendations/generate")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("cached", true);
		expect(mockGenerateDengueRec).toHaveBeenCalledTimes(1);
	});

	test("should return 400 when user has no dengue data", async () => {
		const response = await request(app)
			.post("/recommendations/generate")
			.set("Authorization", `Bearer ${emptyUserToken}`);

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "No dengue data found");
	});

	test("should return 400 when daily recommendation limit is reached", async () => {
		mockFetchIQAir.mockResolvedValue({
			temperature: 31,
			humidity: 78,
			timestamp: "2026-03-21T01:00:00.000Z",
		});

		mockGenerateDengueRec.mockRejectedValue({
			name: "BadRequest",
			message: "Daily recommendation limit reached (5 per day)",
		});

		const response = await request(app)
			.post("/recommendations/generate")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty(
			"message",
			"Daily recommendation limit reached (5 per day)",
		);
	});

	test("should only send recent (<=30 days) dengue data to generator", async () => {
		mockFetchIQAir.mockResolvedValue({
			temperature: 32,
			humidity: 80,
			timestamp: "2026-03-21T01:00:00.000Z",
		});

		jest.spyOn(Dengue, "findAll").mockResolvedValue([
			{ date: "2026-03-20", cases: 10 },
			{ date: "2026-03-10", cases: 9 },
			{ date: "2026-01-01", cases: 3 },
		]);

		mockGenerateDengueRec.mockResolvedValue({
			id: 120,
			riskScore: 0.5,
			riskLevel: "medium",
			actionType: "Observe",
			description: "Recent trend monitored.",
			UserId: user.id,
			cached: false,
		});

		const response = await request(app)
			.post("/recommendations/generate")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(201);
		expect(mockGenerateDengueRec).toHaveBeenCalledTimes(1);
		expect(mockGenerateDengueRec.mock.calls[0][0]).toHaveLength(2);
		expect(mockGenerateDengueRec.mock.calls[0][3]).toBe(10);
	});

	test("should return 401 when token missing", async () => {
		const response = await request(app).post("/recommendations/generate");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when bearer token is empty", async () => {
		const response = await request(app)
			.post("/recommendations/generate")
			.set("Authorization", "Bearer");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});

describe("DELETE /recommendations/:id/delete", () => {
	test("should delete recommendation by id", async () => {
		const response = await request(app)
			.delete(`/recommendations/${recommendationToDelete.id}/delete`)
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty(
			"message",
			`Recommendation with id ${recommendationToDelete.id} has been deleted`,
		);
	});

	test("should return 404 when recommendation not found", async () => {
		const response = await request(app)
			.delete("/recommendations/99999/delete")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "Data not found");
	});

	test("should return 401 when token missing", async () => {
		const response = await request(app).delete("/recommendations/1/delete");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});
