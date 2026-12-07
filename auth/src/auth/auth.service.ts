import { ConflictException, Controller, Injectable, Post } from "@nestjs/common";
import { AuthDto } from "./dto/auth.dto";
import * as bcrypt from 'bcrypt';
import { JwtService } from "@nestjs/jwt";
import { Response } from "express";

interface AuthenticatedUser {
    email: string,
    hashed_password: string 
}

const SALT_ROUNDS_FOR_PASSWORD_HASH = 10

@Injectable()
export class AuthService {
    constructor (private readonly jwtService: JwtService) {}
    private authenticatedUsers: AuthenticatedUser[] = []

    static async hashPassword(password: string) {
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS_FOR_PASSWORD_HASH);
        return hashedPassword;
    }

    async signin() {

    }

    async signup(authDto: AuthDto, res: Response) {
        const {email, password} = authDto

        const email_already_exists = this.authenticatedUsers.find((authenticatedUser) => authenticatedUser.email == email) != undefined
        if (email_already_exists) {
            throw new ConflictException(`Email already exists`) 
        }
        
        const hashedPassword = await AuthService.hashPassword(password)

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
    }

    async signout() {

    }
}
