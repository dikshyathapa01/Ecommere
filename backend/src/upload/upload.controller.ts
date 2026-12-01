import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { UploadService } from './upload.service';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('single')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    return {
      message: 'File uploaded successfully',
      data: await this.uploadService.uploadImage(file),
    };
  }

  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files'))
  async uploadMutiple(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files?.length)
      throw new BadRequestException('No files provided for upload');
    if (files.length > 10)
      throw new BadRequestException('Maximum 10 files are allowed');
    return this.uploadService.uploadMultipleImages(files);
  }

  @Delete('single')
  async deleteSingle(@Body('uploadId') uploadId: string) {
    if (!uploadId) throw new BadRequestException('uploadId is required');
    await this.uploadService.deleteSingle(uploadId);
    return { message: `Upload ${uploadId} deleted successfully` };
  }
}
