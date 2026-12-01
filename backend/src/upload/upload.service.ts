import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Upload } from './upload.entity';

export interface CloudinaryResponse {
  public_id: string;
  secure_url: string;
  original_filename: string;
  bytes: number;
  format: string;
  width?: number;
  height?: number;
}

@Injectable()
export class UploadService {
  constructor(
    @InjectRepository(Upload)
    private readonly uploadRepository: Repository<Upload>,
  ) {}

  async uploadImage(file: Express.Multer.File): Promise<CloudinaryResponse> {
    try {
      return await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'uploads/images', resource_type: 'auto' },
          (error, result) => {
            if (error) reject(new Error(error.message || 'Upload failed'));
            else resolve(result as CloudinaryResponse);
          },
        );
        stream.end(file.buffer);
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      throw new InternalServerErrorException(message);
    }
  }

  async uploadMultipleImages(
    files: Express.Multer.File[],
  ): Promise<CloudinaryResponse[]> {
    return Promise.all(files.map((file) => this.uploadImage(file)));
  }

  async deleteSingle(publicId: string): Promise<{ result: string }> {
    return cloudinary.uploader.destroy(publicId) as Promise<{ result: string }>;
  }

  async saveToDatabase(cloudinaryResult: CloudinaryResponse): Promise<Upload> {
    const upload = this.uploadRepository.create({
      publicId: cloudinaryResult.public_id,
      secureUrl: cloudinaryResult.secure_url,
      originalFilename: cloudinaryResult.original_filename,
      bytes: cloudinaryResult.bytes,
      format: cloudinaryResult.format,
      width: cloudinaryResult.width,
      height: cloudinaryResult.height,
    });
    return this.uploadRepository.save(upload);
  }

  async findUploadById(uploadId: string): Promise<Upload> {
    const upload = await this.uploadRepository.findOneBy({ id: uploadId });
    if (!upload)
      throw new NotFoundException(`Upload with ID ${uploadId} not found`);
    return upload;
  }
}
