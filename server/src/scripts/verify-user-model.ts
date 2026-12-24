import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import mongoose from "mongoose";

import { env, isDevelopment } from "#app/config/env";

import { USER_ROLES } from "#app/constants/roles.constants";

import { logger, closeLogger } from "#app/lib/logger";

import {
  hashPassword,
  verifyPassword,
  needsPasswordRehash,
} from "#app/modules/auth/utils/password";

import { User } from "#app/modules/users/user.model";

import {
  createUser,
  findUserById,
  findUserForAuthentication,
  userExistsByEmail,
  updateLastLogin,
} from "#app/modules/users/user.repository";

import { toUserDTO } from "#app/modules/users/user.mapper";

async function verifyUserModel(): Promise<void> {
  if (!isDevelopment) {
    throw new Error("Verification is development-only.");
  }

  const email = `verify-${randomUUID()}@example.com`;
  const password = "SyntheticTestPassword123!";

  let createdUserId: mongoose.Types.ObjectId | undefined;

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: "greatskills_verification",
      autoIndex: true,
      autoCreate: true,
      serverSelectionTimeoutMS: 5000,
    });

    await User.init();

    const hashedPassword = await hashPassword(password);
    assert.notEqual(hashedPassword, password);
    assert.equal(hashedPassword.length, 60);

    assert.equal(await verifyPassword(password, hashedPassword), true);
    assert.equal(await verifyPassword("incorrect", hashedPassword), false);
    assert.equal(needsPasswordRehash(hashedPassword), false);

    const user = await createUser({
      name: "  Verification User  ",
      email: email.toUpperCase(),
      hashedPassword,
      role: USER_ROLES.STUDENT,
    });

    createdUserId = user._id;

    assert.equal(user.name, "Verification User");
    assert.equal(user.email, email);
    assert.equal(user.role, USER_ROLES.STUDENT);
    assert.equal(user.isActive, true);

    assert.ok(user.created_at instanceof Date);
    assert.ok(user.updated_at instanceof Date);

    assert.equal(await userExistsByEmail(email), true);

    const defaultUser = await User.findById(user._id).orFail();

    assert.equal(defaultUser.hashedPassword, undefined);
    assert.equal(defaultUser.isActive, undefined);

    const authUser = await findUserForAuthentication(email);
    assert.ok(authUser);
    assert.equal(authUser.hashedPassword, hashedPassword);
    assert.equal(authUser.isActive, true);

    const account = await findUserById(user._id.toString());
    assert.ok(account);

    const dto = toUserDTO(account);
    assert.equal(Object.hasOwn(dto, "hashedPassword"), false);
    assert.equal(Object.hasOwn(dto, "isActive"), false);
    assert.equal(Object.hasOwn(user.toJSON(), "hashedPassword"), false);
    assert.equal(typeof dto._id, "string");
    assert.equal(typeof dto.created_at, "string");

    assert.equal(await findUserById("invalid-id"), null);

    await assert.rejects(
      () =>
        createUser({
          name: "Duplicate User",
          email,
          hashedPassword,
          role: USER_ROLES.STUDENT,
        }),
      (error: unknown) => {
        return (
          error instanceof mongoose.mongo.MongoServerError &&
          error.code === 11000
        );
      },
    );

    const invalidUser = new User({
      name: "Invalid Role",
      email,
      hashedPassword,
      role: "invalid-role",
    });

    await assert.rejects(
      () => invalidUser.validate(),
      mongoose.Error.ValidationError,
    );

    const invalidPasswordUser = new User({
      name: "Invalid Password",
      email,
      hashedPassword: "plaintext-password",
      role: USER_ROLES.STUDENT,
    });

    await assert.rejects(
      () => invalidPasswordUser.validate(),
      mongoose.Error.ValidationError,
    );

    await updateLastLogin(user._id.toString());
    const updatedUser = await User.findById(user._id)
      .select("+lastLoginAt")
      .orFail();

    assert.ok(updatedUser.lastLoginAt instanceof Date);

    logger.info(
      {
        event: "verification.user.completed",
        checks: 13,
      },
      "All user model verification checks passed.",
    );
  } finally {
    try {
      if (createdUserId) {
        await User.deleteOne({
          _id: createdUserId,
        });
      }
    } finally {
      await mongoose.disconnect();
    }
  }
}

try {
  await verifyUserModel();
} catch (error: unknown) {
  logger.error(
    {
      event: "verification.user.failed",
      errorType: error instanceof Error ? error.name : "UnknownError",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
    },
    "User model verification failed.",
  );

  process.exitCode = 1;
} finally {
  await closeLogger();
}
