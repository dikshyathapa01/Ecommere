import {
  IsString,
  IsNumber,
  IsInt,
  Min,
  ValidateNested,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsIn,
  ArrayMinSize,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class VariantDto {
  @IsString()
  @IsNotEmpty()
  color!: string;
  @IsOptional()
  @IsString()
  size!: string;
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @Transform(({ value }) => {
    if (value === null || value === undefined || value === '') return 0;
    const stock = Number(value);
    return Number.isFinite(stock) ? stock : 0;
  })
  stock!: number;
}
export class CreateProductDto {
  @IsNotEmpty()
  @IsString()
  name!: string;
  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  @Type(() => Number)
  price!: number;
  @IsNotEmpty()
  @IsString()
  description!: string;
  @IsNotEmpty()
  @IsString()
  brand!: string;
  @IsOptional()
  @IsString()
  @IsIn(['electronics', 'cloth', 'phones', 'speakers'])
  category?: string;
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        const parsed: unknown = JSON.parse(value);
        return parsed;
      } catch {
        return value;
      }
    }
    return value;
  })
  variant!: VariantDto[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageIds?: string[];
}
