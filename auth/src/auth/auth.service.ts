import { ConflictException, Controller, Injectable, NotFoundException, Post, UnauthorizedException, UseGuards } from "@nestjs/common";
import { AuthDto } from "./dto/auth.dto";
import * as bcrypt from 'bcrypt';
import { JwtService } from "@nestjs/jwt";
import type { Response, Request } from "express";

interface AuthenticatedUser {
    email: string,
    hashed_password: string 
}

const SALT_ROUNDS_FOR_PASSWORD_HASH = 10

@Injectable()
export class AuthService {
    constructor (private readonly jwtService: JwtService) {}
    private authenticatedUsers: AuthenticatedUser[] = []

    private async hashPassword(password: string) {
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS_FOR_PASSWORD_HASH);
        return hashedPassword;
    }

    private async createAccessToken(res: Response, email: string) {
        const jwtToken = this.jwtService.signAsync({
            sub: email,
            email: email
        })

        res.cookie('access_token', jwtToken, {
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000 // 1 hour
        });
    }

    async signin(authDto: AuthDto, res: Response) {
        const {email, password} = authDto

        const authenticated_user = this.authenticatedUsers.find((authenticatedUser) => authenticatedUser.email == email) 
        if (!authenticated_user) {
            throw new NotFoundException(`No user with that email was found`)
        }

        const password_is_correct = await bcrypt.compare(password, authenticated_user.hashed_password)
        if (!password_is_correct) {
            throw new UnauthorizedException('Invalid email or password')
        }

        // Issue a new token on sign in
        this.createAccessToken(res, email)
        return {message: "Signed in successfully"}
    }

    async signup(authDto: AuthDto, res: Response) {
        const {email, password} = authDto

        const email_already_exists = this.authenticatedUsers.find((authenticatedUser) => authenticatedUser.email == email) != undefined
        if (email_already_exists) {
            throw new ConflictException(`Email already exists`) 
        }
        
        const hashedPassword = await this.hashPassword(password)

        // Supposed data base, in a real world scenario, we would store data in some MySQL database
        // and do something like db.query('INSERT INTO users (email, hashed_password) VALUES (?, ?))', [email, hashedPassword])
        // and use Kafka so that a producer emits a new topic "add_user_to_db" and then we would have a consumer that would
        // run the db queries.
        this.authenticatedUsers.push({
            email: email,
            hashed_password: hashedPassword
        })

        const jwtToken = this.jwtService.signAsync({
            sub: email,
            email: email
        })

        res.cookie('access_token', jwtToken, {
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000 // 1 hour
        });

        return {message: 'Signed in successfully'}
    }

    async signout(res: Response, req: Request) {
        const access_token = req.cookies?.access_token

        if (!access_token) {
            return { message: "No active login cookie found" }
        }

        res.clearCookie('access_token', {
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            sameSite: 'lax',
            maxAge: 60 * 60 * 1000 // 1 hour
        })

        return { message: 'Signed out successfully' };
    }

    async deleteUser(email: string) {
        const email_already_exists = this.authenticatedUsers.find((authenticatedUser) => authenticatedUser.email == email) != undefined
        if (!email_already_exists) {
            throw new ConflictException(`User with that email does not exist`) 
        }

        this.authenticatedUsers = this.authenticatedUsers.filter((authenticatedUser) => authenticatedUser.email != email)
        return {message: 'Deleted user successfully'}
    }
}
