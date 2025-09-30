"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const bcrypt = __importStar(require("bcryptjs"));
const mongoose_1 = require("mongoose");
const user_schema_1 = require("../auth/schemas/user.schema");
async function main() {
    const MONGODB_URI = process.env.MONGODB_URI;
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@jobfindr.local';
    const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'Admin123!';
    const ADMIN_NAME = process.env.ADMIN_NAME || 'Admin';
    if (!MONGODB_URI)
        throw new Error('MONGODB_URI manquant');
    await (0, mongoose_1.connect)(MONGODB_URI);
    const UserModel = (0, mongoose_1.model)('User', user_schema_1.UserSchema);
    const exists = await UserModel.findOne({ email: ADMIN_EMAIL.toLowerCase() });
    if (exists) {
        console.log('Admin existe déjà:', ADMIN_EMAIL);
        await mongoose_1.connection.close();
        return;
    }
    const hash = await bcrypt.hash(ADMIN_PASS, 10);
    await UserModel.create({
        name: ADMIN_NAME,
        email: ADMIN_EMAIL.toLowerCase(),
        password: hash,
        role: 'admin',
    });
    console.log('Admin créé:', ADMIN_EMAIL);
    await mongoose_1.connection.close();
}
main().catch(e => { console.error(e); process.exit(1); });
//# sourceMappingURL=seed-admin.js.map