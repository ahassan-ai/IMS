const typeorm = require("typeorm");
const bcrypt = require("bcryptjs");

async function testLogin() {
  const ds = new typeorm.DataSource({
    type: "postgres",
    host: "localhost",
    port: 5432,
    username: "postgres",
    password: "",
    database: "ims_db",
    entities: ["D:\\Systems\\ISO Systems\\ims-platform\\backend\\dist\\apps\\api\\modules\\**\\*.entity.js"],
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
    const valid = await bcrypt.compare("Admin@123", user.passwordHash);
    console.log("Password valid:", valid);
  } else {
    console.log("User is NULL/undefined");
  }
  
  await ds.destroy();
}

testLogin().catch(console.error);
