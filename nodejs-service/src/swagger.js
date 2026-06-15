const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Expense Tracker MongoDB Service",
      version: "1.0.0",
      description: "Node.js MongoDB APIs"
    },
    servers: [
      {
        url: "http://localhost:5000"
      }
    ]
  },
  apis: [path.join(__dirname, "routes/*.js")]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;