import { Controller, HttpCode, Body, Post, ConflictException, UsePipes } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from 'bcrypt';
import { z } from 'zod';
import { ZodValidationPipe } from "../pipe/zod-validation-pipe";

const createAccountBodySchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
});

type CreateAccountBodySchema = z.infer<typeof createAccountBodySchema>;

@Controller('/accounts')
export class CreateAccountController {
  constructor(
    private readonly prisma: PrismaService,
  ) { }

  @Post('/create')
  @HttpCode(201)
  @UsePipes(new ZodValidationPipe(createAccountBodySchema))
  async handle(@Body() body: CreateAccountBodySchema) {
    const { name, email, password } = body;
    const userWithSameEmail = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (userWithSameEmail) {
      throw new ConflictException('User with same email already exists');
    }

    const hash = await bcrypt.hash(password, 8);
    return this.prisma.user.create({
      data: {
        name,
        email,
        password: hash,
      },
    });
  }
}