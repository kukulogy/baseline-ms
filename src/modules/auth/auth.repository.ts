import { prisma } from "../../config/prisma";

export class AuthRepository {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email }
    });
  }

  findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id }
    });
  }

  updateRefreshToken(userId: string, refreshTokenHash: string | null) {
    return prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash }
    });
  }
}
