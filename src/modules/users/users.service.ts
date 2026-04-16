import { Role } from "@prisma/client";

import { AppError } from "../../utils/app-error";
import { hashPassword } from "../../utils/password";
import { UsersRepository, toSafeUser } from "./users.repository";

type CreateUserInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: Role;
};

type UpdateSelfInput = {
  firstName?: string;
  lastName?: string;
};

export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async createUser(input: CreateUserInput) {
    const email = input.email.toLowerCase();
    const existingUser = await this.usersRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError(409, "User with this email already exists.");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await this.usersRepository.create({
      email,
      password: passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role ?? Role.USER
    });

    return toSafeUser(user);
  }

  async getCurrentUser(userId: string) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError(404, "User not found.");
    }

    return toSafeUser(user);
  }

  async listUsers() {
    const users = await this.usersRepository.findMany();
    return users.map(toSafeUser);
  }

  async updateSelf(userId: string, input: UpdateSelfInput) {
    await this.getCurrentUser(userId);

    const updatedUser = await this.usersRepository.update(userId, {
      firstName: input.firstName,
      lastName: input.lastName
    });

    return toSafeUser(updatedUser);
  }

  async deleteUser(userId: string) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError(404, "User not found.");
    }

    await this.usersRepository.delete(userId);
  }
}
