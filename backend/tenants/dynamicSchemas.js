// tenants/dynamicSchemas.js
// Placeholder for schema-per-tenant logic.
// For now we return the default Mongoose connection & models.
// Extend this to create separate connections or schemas per tenant.

module.exports = {
  getModelForTenant: (modelName, tenantId) => {
    // Example: return mongoose.model(modelName); // default
    const mongoose = require("mongoose");
    if (mongoose.models[modelName]) return mongoose.model(modelName);
    // In advanced setup you'd compile model per tenant here.
    return mongoose.model(modelName);
  },
};
