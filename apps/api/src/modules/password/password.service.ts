import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac } from "crypto";
import { compare, hash } from "bcryptjs";

@Injectable()
export class PasswordService {
  private readonly pepper: string;
  private readonly saltRounds: number;

  constructor(configService: ConfigService) {
    this.pepper = configService.getOrThrow<string>("PASSWORD_PEPPER");
    this.saltRounds = Number(
      configService.getOrThrow<string>("BCRYPT_SALT_ROUNDS"),
    );
  }

  async hash(plainPassword: string): Promise<string> {
    return hash(this.applyPepper(plainPassword), this.saltRounds);
  }

  async compare(plainPassword: string, passwordHash: string): Promise<boolean> {
    return compare(this.applyPepper(plainPassword), passwordHash);
  }

  private applyPepper(plainPassword: string): string {
    return createHmac("sha256", this.pepper)
      .update(plainPassword)
      .digest("hex");
  }
}
