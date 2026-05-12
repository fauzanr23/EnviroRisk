process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");
const { signToken } = require("../helpers/jwt");
const { Dengue, User, Location, sequelize } = require("../models");

let userToken;
let otherUserToken;
let user;
let otherUser;
let dengueForUpdateId;
let dengueForDeleteId;

beforeAll(async () => {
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
		city: "Bandung",
		state: "West Java",
	});

	user = await User.create({
		firstName: "User",
		lastName: "One",
		email: "user-one@email.com",
		password: "secret123",
		role: "User",
		LocationId: location.id,
	});

	otherUser = await User.create({
		firstName: "User",
		lastName: "Two",
		email: "user-two@email.com",
		password: "secret123",
		role: "User",
		LocationId: location.id,
	});

	userToken = signToken({
		id: user.id,
		email: user.email,
		role: user.role,
	});

	otherUserToken = signToken({
		id: otherUser.id,
		email: otherUser.email,
		role: otherUser.role,
	});

	const seededDengue = await Dengue.bulkCreate([
		{
			date: "2026-03-01",
			cases: 7,
			LocationId: user.LocationId,
			UserId: user.id,
		},
		{
			date: "2026-03-02",
			cases: 10,
			LocationId: user.LocationId,
			UserId: user.id,
		},
		{
			date: "2026-03-03",
			cases: 5,
			LocationId: user.LocationId,
			UserId: user.id,
		},
		{
			date: "2026-03-04",
			cases: 20,
			LocationId: otherUser.LocationId,
			UserId: otherUser.id,
		},
	]);

	dengueForUpdateId = seededDengue[0].id;
	dengueForDeleteId = seededDengue[1].id;
});

afterAll(async () => {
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

describe("GET /dengue", () => {
	test("should get current user dengue data with pagination", async () => {
		const response = await request(app)
			.get("/dengue")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toBeInstanceOf(Object);
		expect(response.body).toHaveProperty("page", 1);
		expect(response.body).toHaveProperty("totalData", 3);
		expect(response.body).toHaveProperty("dataPerPage", 10);
		expect(response.body).toHaveProperty("data", expect.any(Array));
		expect(response.body.data).toHaveLength(3);
	});

	test("should support sorting by date descending", async () => {
		const response = await request(app)
			.get("/dengue?sort=-date")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body.data[0]).toHaveProperty("date", "2026-03-03");
	});

	test("should return 401 when token is missing", async () => {
		const response = await request(app).get("/dengue");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when token is invalid", async () => {
		const response = await request(app)
			.get("/dengue")
			.set("Authorization", "Bearer invalid-token");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});

describe("POST /dengue", () => {
	test("should create new dengue data", async () => {
		const payload = {
			date: "2026-03-05",
			cases: 12,
		};

		const response = await request(app)
			.post("/dengue")
			.set("Authorization", `Bearer ${userToken}`)
			.send(payload);

		expect(response.status).toBe(201);
		expect(response.body).toHaveProperty("id", expect.any(Number));
		expect(response.body).toHaveProperty("date", payload.date);
		expect(response.body).toHaveProperty("cases", payload.cases);
		expect(response.body).toHaveProperty("UserId", user.id);
		expect(response.body).toHaveProperty("LocationId", user.LocationId);
	});

	test("should return 401 when token is missing", async () => {
		const response = await request(app).post("/dengue").send({
			date: "2026-03-06",
			cases: 5,
		});

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 400 when date is missing", async () => {
		const response = await request(app)
			.post("/dengue")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				date: "",
				cases: 8,
			});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "Date required");
	});

	test("should return 400 when cases is below 0", async () => {
		const response = await request(app)
			.post("/dengue")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				date: "2026-03-06",
				cases: -1,
			});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty(
			"message",
			"Dengue case cannot be lower than 0",
		);
	});
});

describe("PUT /dengue/:id", () => {
	test("should update dengue data by id", async () => {
		const payload = {
			date: "2026-03-10",
			cases: 30,
		};

		const response = await request(app)
			.put(`/dengue/${dengueForUpdateId}`)
			.set("Authorization", `Bearer ${userToken}`)
			.send(payload);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("id", dengueForUpdateId);
		expect(response.body).toHaveProperty("date", payload.date);
		expect(response.body).toHaveProperty("cases", payload.cases);
	});

	test("should return 401 when token is missing", async () => {
		const response = await request(app).put(`/dengue/${dengueForUpdateId}`).send({
			date: "2026-03-11",
			cases: 9,
		});

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 404 when data does not exist", async () => {
		const response = await request(app)
			.put("/dengue/99999")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				date: "2026-03-11",
				cases: 9,
			});

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "Data not found");
	});

	test("should return 400 for invalid cases", async () => {
		const response = await request(app)
			.put(`/dengue/${dengueForUpdateId}`)
			.set("Authorization", `Bearer ${otherUserToken}`)
			.send({
				date: "2026-03-11",
				cases: -2,
			});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty(
			"message",
			"Dengue case cannot be lower than 0",
		);
	});
});

describe("DELETE /dengue/:id", () => {
	test("should delete dengue data by id", async () => {
		const response = await request(app)
			.delete(`/dengue/${dengueForDeleteId}`)
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty(
			"message",
			expect.stringContaining("has been deleted"),
		);
	});

	test("should return 401 when token is missing", async () => {
		const response = await request(app).delete("/dengue/1");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 404 when data does not exist", async () => {
		const response = await request(app)
			.delete("/dengue/99999")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "Data not found");
	});
});
