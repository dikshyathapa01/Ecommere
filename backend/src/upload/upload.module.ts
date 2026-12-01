import { Module } from '@nestjs/common';
import { UploadService } from './upload.service';
import { UploadController } from './upload.controller';
import { v2 as cloudinary } from 'cloudinary';
import * as multer from 'multer';
import { MulterModule } from '@nestjs/platform-express';
import { Upload } from './upload.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import config from 'config/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Upload]),
    MulterModule.register({
      storage: multer.memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowedMimes = [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
        ];
        cb(
          allowedMimes.includes(file.mimetype)
            ? null
            : new Error('Invalid file type'),
          allowedMimes.includes(file.mimetype),
        );
      },
    }),
  ],
  providers: [
    {
      provide: 'CLOUDINARY_CONFIG',
      useFactory: () => {
        cloudinary.config({
          cloud_name: config().cloudinary.cloudName,
          api_key: config().cloudinary.apiKey,
          api_secret: config().cloudinary.apiSecret,
        });
      },
    },
    UploadService,
  ],
  controllers: [UploadController],
  exports: [UploadService],
})
export class UploadModule {}
