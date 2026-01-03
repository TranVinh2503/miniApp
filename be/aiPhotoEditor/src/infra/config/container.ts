import { prisma } from '../persistence/prismaClient.js';
import { CategoryPrismaRepository } from '../persistence/repositories/categoryRepoPrisma.js';
import { ProductPrismaRepository } from '../persistence/repositories/productRepoPrisma.js';
import { CategoryService } from '../../domain/services/categoryService.js';
import { ProductService } from '../../domain/services/productService.js';
import { PhotoAnalysisPrismaRepository } from '../persistence/repositories/photoAnalysisRepoPrisma.js';
import { PhotoAnalysisService } from '../../domain/services/photoAnalysisService.js';
import { PromptService } from '../../domain/services/promptService.js';
import { GenerateService } from '../../domain/services/generateService.js';

class Container {
  private static _instance: Container;
  readonly categoryRepo = new CategoryPrismaRepository(prisma);
  readonly productRepo = new ProductPrismaRepository(prisma);
  readonly photoAnalysisRepo = new PhotoAnalysisPrismaRepository(prisma);
  readonly categoryService = new CategoryService(this.categoryRepo, this.productRepo);
  readonly productService = new ProductService(this.productRepo, this.categoryRepo);
  readonly photoAnalysisService = new PhotoAnalysisService(this.photoAnalysisRepo);
  readonly promptService = new PromptService();
  readonly generateService = new GenerateService();

  static get instance() {
    if (!this._instance) this._instance = new Container();
    return this._instance;
  }
}

export const container = Container.instance;
