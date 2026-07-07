const typeorm = require("typeorm");
const bcrypt = require("bcryptjs");

async function testLogin() {
  const dbPassword = process.env.DB_PASSWORD;
  if (!dbPassword) { console.error('FATAL: DB_PASSWORD environment variable is required'); process.exit(1); }
  const ds = new typeorm.DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USERNAME || "postgres",
    password: dbPassword,
    database: process.env.DB_DATABASE || "ims_db",
    entities: [__dirname + "/../dist/apps/api/**/*.entity.js"],
    synchronize: false,
  });
  await ds.initialize();
  
  const repo = ds.getRepository("User");
  const user = await repo.findOne({
    where: { email: "admin@ims-system.com" },
    relations: ["roles", "roles.permissions"],
  });
  
  console.log("User found:", !!user);
  
  if (user) {
    console.log("Email:", user.email);
    console.log("Has passwordHash:", !!user.passwordHash);
    console.log("isActive:", user.isActive);
    console.log("loginAttempts:", user.loginAttempts);
    console.log("lockedUntil:", user.lockedUntil);
    const testPwd = process.argv[2] || process.env.SEED_DEMO_PASSWORD;
    if (!testPwd) { console.log("Provide password as argument or set SEED_DEMO_PASSWORD"); } else {
      const valid = await bcrypt.compare(testPwd, user.passwordHash);
      console.log("Password valid:", valid);
    }
  } else {
    console.log("User is NULL/undefined");
  }
  
  await ds.destroy();
}

testLogin().catch(console.error);
