process.env.NODE_ENV = "test";

const mockVerifyIdToken = jest.fn();

jest.mock("google-auth-library", () => {
	return {
		OAuth2Client: jest.fn().mockImplementation(() => ({
			verifyIdToken: mockVerifyIdToken,
		})),
	};
});

const request = require("supertest");
const app = require("../app");
const { User, Location, sequelize } = require("../models");

let location;

beforeAll(async () => {
	location = await Location.create({
		city: "Jakarta",
		state: "DKI Jakarta",
	});

	await User.create({
		firstName: "Admin",
		lastName: "Test",
		email: "admin-test@email.com",
		password: "admin123",
		role: "Admin",
		LocationId: location.id,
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

describe("POST /login", () => {
	test("should send access token", async () => {
		const testUser = {
			email: "admin-test@email.com",
			password: "admin123",
		};

		const response = await request(app).post("/login").send(testUser);

		expect(response.status).toBe(200);
		expect(response.body).toHaveProperty("access_token", expect.any(String));
	});

	test("should return 400 if email not given", async () => {
		const testUser = {
			email: "",
			password: "admin123",
		};

		const response = await request(app).post("/login").send(testUser);

		expect(response.status).toBe(400);
		expect(response.body).toBeInstanceOf(Object);
		expect(response.body).toHaveProperty("message", "Email is required");
	});

	test("should return 400 if password not given", async () => {
		const testUser = {
			email: "admin-test@email.com",
			password: "",
		};

		const response = await request(app).post("/login").send(testUser);

		expect(response.status).toBe(400);
		expect(response.body).toBeInstanceOf(Object);
		expect(response.body).toHaveProperty("message", "Password is required");
	});

	test("should return 401 for invalid email", async () => {
		const testUser = {
			email: "admin-missing@email.com",
			password: "admin123",
		};

		const response = await request(app).post("/login").send(testUser);

		expect(response.status).toBe(401);
		expect(response.body).toBeInstanceOf(Object);
		expect(response.body).toHaveProperty("message", "Invalid Email/Password");
	});

	test("should return 401 for invalid password", async () => {
		const testUser = {
			email: "admin-test@email.com",
			password: "wrong-pass",
		};

		const response = await request(app).post("/login").send(testUser);

		expect(response.status).toBe(401);
		expect(response.body).toBeInstanceOf(Object);
		expect(response.body).toHaveProperty("message", "Invalid Email/Password");
	});
});

describe("POST /register", () => {
	test("should create user successfully", async () => {
		const payload = {
			firstName: "Fauzan",
			lastName: "R23",
			email: "fauzan-r23@email.com",
			password: "secret123",
			LocationId: location.id,
		};

		const response = await request(app).post("/register").send(payload);

		expect(response.status).toBe(201);
		expect(response.body).toHaveProperty("id", expect.any(Number));
		expect(response.body).toHaveProperty("firstName", payload.firstName);
		expect(response.body).toHaveProperty("lastName", payload.lastName);
		expect(response.body).toHaveProperty("email", payload.email);
		expect(response.body).toHaveProperty("role", "User");
		expect(response.body).toHaveProperty("LocationId", location.id);
	});

	test("should return 400 when firstName is missing", async () => {
		const payload = {
			firstName: "",
			lastName: "R23",
			email: "missing-firstname@email.com",
			password: "secret123",
			LocationId: location.id,
		};

		const response = await request(app).post("/register").send(payload);

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "First name required");
	});

	test("should return 400 for invalid email format", async () => {
		const payload = {
			firstName: "Invalid",
			lastName: "Email",
			email: "not-an-email",
			password: "secret123",
			LocationId: location.id,
		};

		const response = await request(app).post("/register").send(payload);

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "Invalid email format");
	});

	test("should return 400 for duplicate email", async () => {
		const payload = {
			firstName: "Dup",
			lastName: "Mail",
			email: "admin-test@email.com",
			password: "secret123",
			LocationId: location.id,
		};

		const response = await request(app).post("/register").send(payload);

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty(
			"message",
			"Email has already been registered",
		);
	});
});

describe("POST /google-login", () => {
	beforeEach(() => {
		mockVerifyIdToken.mockReset();
	});

	test("should return 400 when google token is missing", async () => {
		const response = await request(app).post("/google-login");

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "Invalid Token");
	});

	test("should return 400 when google email is not verified", async () => {
		mockVerifyIdToken.mockResolvedValue({
			getPayload: () => ({
				email_verified: false,
				email: "google-unverified@email.com",
			}),
		});

		const response = await request(app)
			.post("/google-login")
			.set("access_token_google", "mock-google-token");

		expect(response.status).toBe(400);
		expect(response.body).toHaveProperty("message", "Email is not verified");
	});

	test("should return access token for existing user", async () => {
		mockVerifyIdToken.mockResolvedValue({
			getPayload: () => ({
				email_verified: true,
				email: "admin-test@email.com",
				given_name: "Admin",
				family_name: "Test",
			}),
		});

		const response = await request(app)
			.post("/google-login")
			.set("access_token_google", "mock-google-token");

		expect(response.status).toBe(201);
		expect(response.body).toHaveProperty("access_token", expect.any(String));
	});

	test("should create new user and return access token", async () => {
		mockVerifyIdToken.mockResolvedValue({
			getPayload: () => ({
				email_verified: true,
				email: "new-google-user@email.com",
				given_name: "New",
				family_name: "GoogleUser",
			}),
		});

		const response = await request(app)
			.post("/google-login")
			.set("access_token_google", "mock-google-token");

		expect(response.status).toBe(201);
		expect(response.body).toHaveProperty("access_token", expect.any(String));

		const createdUser = await User.findOne({
			where: { email: "new-google-user@email.com" },
		});

		expect(createdUser).toBeTruthy();
		expect(createdUser.firstName).toBe("New");
		expect(createdUser.lastName).toBe("GoogleUser");
		expect(createdUser.role).toBe("User");
		expect(createdUser.LocationId).toBe(1);
	});
});

