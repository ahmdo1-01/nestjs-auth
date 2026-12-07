import { Body, Controller, Post, Res } from "@nestjs/common";
import {AuthService} from './auth.service'
import { AuthDto } from "./dto/auth.dto";
import type { Response } from "express";

@Controller('auth')
export class AuthController {
    constructor (private readonly authService: AuthService) {console.log("test")}

    @Post('signup')
    signup(@Body() authDto: AuthDto, @Res({ passthrough: true }) res: Response) {
        return this.authService.signup(authDto, res)
    }

    @Post('signin')
    signin(@Body() authDto: AuthDto) {
        this.authService.signin()
    }

    @Post('signout')
    signout() {
        this.authService.signout()
    }
}
