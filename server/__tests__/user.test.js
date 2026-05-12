process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");
const { signToken } = require("../helpers/jwt");
const { User, Location, sequelize } = require("../models");

let user;
let userToken;
let secondUser;
let locationOne;
let locationTwo;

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

	locationOne = await Location.create({
		city: "Jakarta",
		state: "DKI Jakarta",
	});

	locationTwo = await Location.create({
		city: "Bandung",
		state: "West Java",
	});

	user = await User.create({
		firstName: "Profile",
		lastName: "User",
		email: "profile-user@email.com",
		password: "secret123",
		role: "User",
		LocationId: locationOne.id,
	});

	secondUser = await User.create({
		firstName: "Another",
		lastName: "User",
		email: "another-user@email.com",
		password: "secret123",
		role: "User",
		LocationId: locationOne.id,
	});

	userToken = signToken({
		id: user.id,
		email: user.email,
		role: user.role,
	});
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

afterEach(() => {
	jest.restoreAllMocks();
});

describe("GET /profile", () => {
	test("should get logged in user profile", async () => {
		const response = await request(app)
			.get("/profile")
			.set("Authorization", `Bearer ${userToken}`);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("id", user.id);
		expect(response.body).toHaveProperty("firstName", "Profile");
		expect(response.body).toHaveProperty("email", "profile-user@email.com");
		expect(response.body).toHaveProperty("LocationId", locationOne.id);
	});

	test("should return 401 when token missing", async () => {
		const response = await request(app).get("/profile");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when token invalid", async () => {
		const response = await request(app)
			.get("/profile")
			.set("Authorization", "Bearer invalid-token");

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 401 when token user is not found", async () => {
		const missingUserToken = signToken({
			id: 999999,
			email: "missing-user@email.com",
			role: "User",
		});

		const response = await request(app)
			.get("/profile")
			.set("Authorization", `Bearer ${missingUserToken}`);

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});
});

describe("PUT /profile", () => {
	test("should update profile successfully", async () => {
		const payload = {
			firstName: "ProfileUpdated",
			lastName: "UserUpdated",
			email: "profile-updated@email.com",
			password: "newsecret123",
		};

		const response = await request(app)
			.put("/profile")
			.set("Authorization", `Bearer ${userToken}`)
			.send(payload);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("id", user.id);
		expect(response.body).toHaveProperty("firstName", payload.firstName);
		expect(response.body).toHaveProperty("lastName", payload.lastName);
		expect(response.body).toHaveProperty("email", payload.email);
	});

	test("should update profile without password", async () => {
		const payload = {
			firstName: "ProfileNoPass",
			lastName: "UserNoPass",
			email: "profile-nopass@email.com",
		};

		const response = await request(app)
			.put("/profile")
			.set("Authorization", `Bearer ${userToken}`)
			.send(payload);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("id", user.id);
		expect(response.body).toHaveProperty("firstName", payload.firstName);
		expect(response.body).toHaveProperty("lastName", payload.lastName);
		expect(response.body).toHaveProperty("email", payload.email);
	});

	test("should ignore password update when password is whitespace", async () => {
		const existingUser = await User.findByPk(user.id);
		const previousPasswordHash = existingUser.password;

		const response = await request(app)
			.put("/profile")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				firstName: "WhitespacePass",
				lastName: "User",
				email: "whitespace-pass@email.com",
				password: "   ",
			});

		const updatedUser = await User.findByPk(user.id);

		expect(response.status).toBe(200);
		expect(updatedUser.password).toBe(previousPasswordHash);
	});

	test("should return 401 when token missing", async () => {
		const response = await request(app).put("/profile").send({
			firstName: "NoAuth",
			lastName: "User",
			email: "noauth@email.com",
			password: "secret123",
		});

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 400 when email format invalid", async () => {
		const response = await request(app)
			.put("/profile")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				firstName: "Invalid",
				lastName: "Email",
				email: "not-an-email",
				password: "secret123",
			});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "Invalid email format");
	});

	test("should return 400 when email already used", async () => {
		const response = await request(app)
			.put("/profile")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				firstName: "Duplicate",
				lastName: "Email",
				email: secondUser.email,
				password: "secret123",
			});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty(
			"message",
			"Email has already been registered",
		);
	});

	test("should return 404 when user is missing in controller", async () => {
		jest
			.spyOn(User, "findByPk")
			.mockResolvedValueOnce(user)
			.mockResolvedValueOnce(null);

		const response = await request(app)
			.put("/profile")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				firstName: "Missing",
				lastName: "User",
				email: "missing-user@email.com",
				password: "secret123",
			});

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "User not Found");
	});
});

describe("PATCH /profile/set-location", () => {
	test("should update user location successfully", async () => {
		const response = await request(app)
			.patch("/profile/set-location")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				LocationId: locationTwo.id,
			});

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("id", user.id);
		expect(response.body).toHaveProperty("LocationId", locationTwo.id);
	});

	test("should return 401 when token missing", async () => {
		const response = await request(app).patch("/profile/set-location").send({
			LocationId: locationOne.id,
		});

		expect(response.status).toBe(401);
		expect(response.body).toHaveProperty("message", "Invalid token");
	});

	test("should return 400 when location id is null", async () => {
		const response = await request(app)
			.patch("/profile/set-location")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				LocationId: null,
			});

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "Location required");
	});

	test("should return 404 when user is missing in patch location", async () => {
		jest
			.spyOn(User, "findByPk")
			.mockResolvedValueOnce(user)
			.mockResolvedValueOnce(null);

		const response = await request(app)
			.patch("/profile/set-location")
			.set("Authorization", `Bearer ${userToken}`)
			.send({
				LocationId: locationTwo.id,
			});

		expect(response.status).toBe(404);
		expect(response.body).toHaveProperty("message", "User not Found");
	});
});
