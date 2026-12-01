import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-products.dto';
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}
  getAllProducts(): Promise<Product[]> {
    try {
      return this.productRepository.find();
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  getOneProduct(id: string): Promise<Product | null> {
    try {
      return this.productRepository.findOneBy({ id });
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  async deleteOneProduct(id: string): Promise<void> {
    try {
      await this.productRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
  async addProduct(createProductDto: CreateProductDto): Promise<Product> {
    try {
      const variant = createProductDto.variant.map((item) => ({
        color: String(item.color ?? '').trim(),
        size: String(item.size ?? '').trim(),
        stock: Number.isFinite(Number(item.stock)) ? Number(item.stock) : 0,
      }));
      if (
        variant.some(
          (item) =>
            !item.color || !Number.isInteger(item.stock) || item.stock < 0,
        )
      ) {
        throw new BadRequestException('Variant color and stock are required');
      }
      const product = this.productRepository.create({
        ...createProductDto,
        price: Number(createProductDto.price),
        variant,
      });
      return await this.productRepository.save(product);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException(error);
    }
  }
  async updateProduct(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    try {
      const existingProduct = await this.productRepository.findOneBy({ id });
      if (!existingProduct) {
        throw new NotFoundException('Product not found');
      }
      if (updateProductDto.price !== undefined) {
        updateProductDto.price = Number(updateProductDto.price);
      }
      if (updateProductDto.variant) {
        updateProductDto.variant = updateProductDto.variant.map((variant) => ({
          ...variant,
          stock: Number(variant.stock),
        }));
      }
      const updatedProduct = this.productRepository.merge(
        existingProduct,
        updateProductDto,
      );
      return this.productRepository.save(updatedProduct);
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
}
