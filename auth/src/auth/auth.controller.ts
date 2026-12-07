import { Body, Controller, Post, Req, Res } from "@nestjs/common";
import {AuthService} from './auth.service'
import { AuthDto } from "./dto/auth.dto";
import type { Response, Request } from "express";

@Controller('auth')
export class AuthController {
    constructor (private readonly authService: AuthService) {console.log("test")}

    @Post('signup')
    signup(@Body() authDto: AuthDto, @Res({ passthrough: true }) res: Response) {
        console.log("Running")
        return this.authService.signup(authDto, res)
    }

    @Post('signin')
    signin(@Body() authDto: AuthDto, @Res({passthrough: true}) res: Response) {
        this.authService.signin(authDto, res)
    }

    @Post('signout')
    signout(@Res({passthrough: true}) res: Response, @Req() req: Request) {
        return this.authService.signout(res, req)
    }
}
