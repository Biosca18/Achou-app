import { Injectable } from "@nestjs/common";
import { UsersService } from "@/modules/users/users.service";
import { PasswordService } from "@/modules/password/password.service";
import { JwtService } from "@nestjs/jwt";
import { AuthenticationError } from "./errors/invalid-credentials.error";

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new AuthenticationError();
    }

    const passwordMatch = await this.passwordService.compare(
      password,
      user.passwordHash,
    );

    if (!passwordMatch) {
      throw new AuthenticationError();
    }

    const payload = { sub: user.id };

    const token = await this.jwtService.signAsync(payload);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    };
  }
}
