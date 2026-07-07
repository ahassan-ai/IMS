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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageModule = exports.StorageService = exports.LocalStorageStrategy = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let LocalStorageStrategy = class LocalStorageStrategy {
    basePath;
    baseUrl;
    constructor(configService) {
        this.basePath = configService.get('STORAGE_PATH', './uploads');
        this.baseUrl = configService.get('STORAGE_URL', '/uploads');
        if (!fs.existsSync(this.basePath)) {
            fs.mkdirSync(this.basePath, { recursive: true });
        }
    }
    async save(file) {
        const timestamp = Date.now();
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
        const filename = `${timestamp}_${safeName}`;
        const filePath = path.join(this.basePath, filename);
        await fs.promises.writeFile(filePath, file.buffer);
        return {
            filename,
            path: filePath,
            url: `${this.baseUrl}/${filename}`,
            size: file.size,
            mimetype: file.mimetype,
        };
    }
    async delete(filePath) {
        if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);
        }
    }
    getUrl(filePath) {
        const relative = path.relative(this.basePath, filePath);
        return `${this.baseUrl}/${relative.replace(/\\/g, '/')}`;
    }
};
exports.LocalStorageStrategy = LocalStorageStrategy;
exports.LocalStorageStrategy = LocalStorageStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LocalStorageStrategy);
let StorageService = class StorageService {
    strategy;
    constructor(strategy) {
        this.strategy = strategy;
    }
    save(file) {
        return this.strategy.save(file);
    }
    delete(filePath) {
        return this.strategy.delete(filePath);
    }
    getUrl(filePath) {
        return this.strategy.getUrl(filePath);
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [Object])
], StorageService);
let StorageModule = class StorageModule {
};
exports.StorageModule = StorageModule;
exports.StorageModule = StorageModule = __decorate([
    (0, common_1.Module)({
        providers: [
            LocalStorageStrategy,
            {
                provide: StorageService,
                useFactory: (strategy) => new StorageService(strategy),
                inject: [LocalStorageStrategy],
            },
        ],
        exports: [StorageService, LocalStorageStrategy],
    })
], StorageModule);
//# sourceMappingURL=index.js.map