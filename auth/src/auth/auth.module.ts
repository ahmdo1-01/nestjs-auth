import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt'

@Module({
  imports: [
    JwtModule.register({
        secret: process.env.JWT_SECRET || 'super_secret_key',
        signOptions: {'expiresIn': '30d'}
    })
  ],
  controllers: [AuthController],
  providers: [AuthService],
})

export class AuthModule {}