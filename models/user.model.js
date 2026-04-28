const { DataTypes } = require("sequelize");

// user.model.js : User model
// Use Case : User model
// Step 1: Define the user model
// Step 2: Define the user schema
// Step 3: Define the user table
// Step 4: Define the user indexes
// Step 5: Define the user relationships
// Step 6: Define the user methods
function defineUser(sequelize) {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(320),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      name: {
        type: DataTypes.STRING(200),
        allowNull: true,
      },
      provider: {
        type: DataTypes.ENUM("local", "google"),
        allowNull: false,
        defaultValue: "local",
      },
      passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      googleId: {
        type: DataTypes.STRING(64),
        allowNull: true,
        unique: true,
      },
    },
    {
      tableName: "users",
      underscored: true,
      indexes: [{ unique: true, fields: ["email"] }],
    }
  );

  return User;
}

module.exports = { defineUser };

