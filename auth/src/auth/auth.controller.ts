import { Body, Controller, Delete, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import {AuthService} from './auth.service'
import { AuthDto } from "./dto/auth.dto";
import type { Response, Request } from "express";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { RolesGuard } from "./guards/roles.guard";
import { Roles } from "./decorators/role.decorator";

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
        return this.authService.signin(authDto, res)
    }

    @Post('signout')
    signout(@Res({passthrough: true}) res: Response, @Req() req: Request) {
        return this.authService.signout(res, req)
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles("admin")
    @Delete()
    deleteUser(@Query('email') email: string) {
        console.log("test")
        return this.authService.deleteUser(email)
    }
}
