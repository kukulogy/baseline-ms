import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export async function hashPassword(value: string) {
  return bcrypt.hash(value, SALT_ROUNDS);
}

export async function comparePassword(value: string, hashedValue: string) {
  return bcrypt.compare(value, hashedValue);
}
