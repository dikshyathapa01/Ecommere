import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Put,
  Param,
  UseInterceptors,
  UploadedFiles,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-products.dto';
import { Product } from './entities/product.entity';
import { UploadService } from '../upload/upload.service';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productService: ProductsService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @UseInterceptors(FilesInterceptor('imageIds'))
  addProduct(
    @Body() productBody: CreateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
    @Req() request?: Request,
  ) {
    const rawVariant =
      (request?.body as { variant?: unknown } | undefined)?.variant ??
      (productBody as unknown as { variant?: unknown }).variant;
    if (typeof rawVariant === 'string') {
      try {
        productBody.variant = JSON.parse(
          rawVariant,
        ) as CreateProductDto['variant'];
      } catch {
        productBody.variant = [];
      }
    } else if (Array.isArray(rawVariant)) {
      productBody.variant = rawVariant as CreateProductDto['variant'];
    }
    productBody.variant = (productBody.variant || []).map((variant) => ({
      color: String(variant.color ?? '').trim(),
      size: String(variant.size ?? '').trim(),
      stock: Number(variant.stock),
    }));
    if (files.length > 0) {
      return this.uploadService
        .uploadMultipleImages(files)
        .then(async (uploads) => {
          productBody.imageIds = uploads.map((upload) => upload.secure_url);
          return this.productService.addProduct(productBody);
        });
    }
    return this.productService.addProduct(productBody);
  }

  @Put('/:id')
  updateProduct(
    @Body() updateProductDto: UpdateProductDto,
    @Param('id') id: string,
  ) {
    return this.productService.updateProduct(id, updateProductDto);
  }

  @Get('/')
  getAllProducts(): Promise<Product[]> {
    return this.productService.getAllProducts();
  }

  @Get('/:id')
  getOneProduct(@Param('id') id: string) {
    return this.productService.getOneProduct(id);
  }

  @Delete('/:id')
  DeleteOneProduct(@Param('id') id: string) {
    return this.productService.deleteOneProduct(id);
  }
}
