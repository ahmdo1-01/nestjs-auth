import { IsEmail, IsNotEmpty, IsString, Length, MinLength } from "class-validator"

export class AuthDto {
    @IsEmail()
    @IsNotEmpty()
    public email: string 

    @IsString()
    @Length(3, 20, {message: 'Password has to be between 3 and 20 characters'})
    @IsNotEmpty()
    public password: string
}